# Backlinks & Duty-Roster Platform — Portfolio Notes

> Internal source material for my portfolio website. Not a project doc — trim/polish before publishing.

## One-line pitch

A production internal platform I designed and built solo, end-to-end (data pipeline, database, backend, frontend), for an SEO/media operations team: one module turns messy, hand-maintained Google Sheets into a reliable daily SEO backlink-tracking dashboard; a second module is a real-time shift-roster and incident-logging system for a 24/7 on-call team. Both are live in production today.

## My role

Solo full-stack developer and technical owner — architecture, database schema and migrations, the data-sync pipeline, backend/API logic (Postgres functions + Next.js route handlers), and the frontend, across both modules. No other engineers on the build; a product owner supplied business rules and signed off on edge cases.

## Context / problem

An SEO team tracked backlink-building work (which domains, which employees, how many backlinks per day, GSC/Ahrefs performance) across ~5 separate Google Sheets with inconsistent structure, manually re-typed targets, and no single source of truth. Reporting was manual and error-prone. Separately, a 24/7 on-call rotation (3 regions) needed a system to manage shift swaps, live "on-air" checks, and error logging — previously tracked ad hoc.

I designed and built an internal platform to solve both: a scheduled sync pipeline that reads the Sheets as-is (no workflow change forced on the ops team) and computes trustworthy daily metrics, plus a separate real-time roster app with hard timing/security guarantees around shift changes.

## Architecture

Monorepo (pnpm workspaces, TypeScript, Node ≥22), 4 packages:

| Package | Role |
|---|---|
| `packages/core` | Pure calculation library — zero network/DB/file I/O. Normalization (string/domain/URL/TLD), work-calendar math (holidays, off-days, cumulative targets), and all per-dashboard metric functions. Fully unit-tested, trivially testable because it's pure. |
| `packages/sync` | Reads 5 Google Sheets directly via a service account, resolves columns by **header text** (not column letters), validates, writes to Postgres, then calls `core` to compute and persist derived metrics. |
| `packages/duty` | Business logic for the shift-roster module: rotation rules, swap-window locking, server-time utilities. Also owns a separate integration-test suite that runs against a real Postgres instance. |
| `apps/web` | Next.js 16 (App Router) frontend — read-only dashboards for the Backlinks module, read/write real-time UI for the Duty module. |

Database: Supabase/Postgres, 25 tables across two schemas-by-convention (Backlinks + Duty, sharing an `employee`/`app_access` table), 28 migrations.

## Tech stack

- **Language/tooling**: TypeScript (strict), pnpm workspaces, Vitest, ESLint 9 (flat config)
- **Frontend**: Next.js 16 (App Router), React 19, Supabase SSR auth, Recharts for charts, Iconify for icons — hand-rolled CSS (no UI framework), with CSS correctness enforced by unit tests
- **Backend/data**: Supabase (Postgres + Auth + Realtime + RLS), `google-auth-library` for service-account access to Sheets, Postgres functions (`plpgsql`) for all state-changing duty operations
- **Automation**: GitHub Actions, Supabase `pg_cron` + `pg_net`, Supabase Vault for secrets
- **Testing**: Vitest across all packages; a dedicated DB-integration suite for the duty module running real Postgres RPC calls (not mocked); architecture rules (import boundaries, no-hardcoded-time-constants) enforced as unit tests, not just lint

## Engineering highlights (most portfolio-worthy first)

**1. Header-anchor spreadsheet parser, not column-letter parsing.**
Built a generic, config-driven column resolver that locates the header row by scanning for a known set of anchor titles, splits a single header row into logical blocks using per-block anchors, and matches fields by normalized header text with alias support. Handles real-world spreadsheet mess: merged two-tier headers (name row + sub-header row matched by name, not position), "month group" headers that float a label one row above a block of positional sub-columns, and tolerates `#REF!` errors in label cells without breaking column resolution. Every parsing problem produces a typed, leveled issue (`error`/`warning`, blocking or not) so one broken block degrades gracefully instead of failing the whole sync.

**2. Dual-redundant, state-aware cron scheduling.**
GitHub Actions' native `schedule:` trigger proved unreliable in practice (observed delays of 5–9 hours). I moved the primary trigger to Supabase `pg_cron` calling GitHub's `workflow_dispatch` REST API via `pg_net` at the exact target time, with the GitHub secret stored in Supabase Vault. Kept GitHub's own schedule as a backup — but made it check the run log first and skip itself if the primary already succeeded in the last 12 hours, so the fallback never produces a duplicate run. Overlap is prevented at two independent layers: GitHub's `concurrency` group, and a DB-level "already running" lock with a 30-minute staleness timeout.

**3. Millisecond-accurate, server-decided time-window locking for shift swaps.**
Shift swaps are locked between 15:30:00 and 19:00:00 (Vietnam time) daily, with the boundary decided inside the database transaction (Postgres server clock, after row locks are taken) rather than trusted from client or app-server time — closing the race-condition window entirely. On the client, built an NTP-style clock estimator using `performance.now()` calibrated against periodic server time samples, with explicit detection of "this sample can't be trusted" (e.g. the device went to sleep) so the UI never shows a countdown based on a stale or jumped wall clock. The UI never pre-pads the deadline for safety margin — it trusts the server as the single source of truth and surfaces a clear rejection if a request lands a moment late.

**4. Security boundaries enforced as code, not convention.**
Row-Level Security is default-deny: all default privileges are revoked at the schema level so any newly created table is locked down automatically, and only a narrow, explicit `SELECT` grant opens read access where needed. Denied access returns a real Postgres permission error rather than silently returning empty rows, which made debugging access issues far easier. The realtime layer never exposes the user's real (httpOnly) session; the browser gets a short-lived, scope-limited token purely to receive "something changed, go refetch" signals — never a data channel in its own right.

**5. Fail-closed data lifecycle management.**
A scheduled maintenance job archives old action-log rows to a Google Sheet before deleting them from Postgres, and only deletes rows it has independently read back and confirmed were saved — a save failure means nothing gets deleted. The same job monitors table/database size against plan limits and fails loudly (visible, emailed CI failure) rather than quietly degrading.

**6. Idempotent writes for a real-time, multi-user UI.**
Every state-changing duty action carries an idempotency key, so a double-click or a retried request after a flaky connection replays the original result instead of creating a duplicate shift-swap or check entry — important for a system people operate under time pressure.

## Module 1 — Backlink Management Dashboard

- Ingests 5 Google Sheets (2 project sheets, a shared domain pool, GSC export, Ahrefs export) on a daily schedule, no change required to how the ops team already works in Sheets.
- Computes and serves ~10 dashboards: overview, per-employee performance, keyword targets by phase, output/index status, GSC link data, Ahrefs backlink gaps, domain pool health, data-quality/error review, sync status.
- Frontend is strictly read-only against precomputed snapshots — all calculation happens server-side in the sync job, keeping the UI fast and simple.

## Module 2 — Duty Roster (real-time, 24/7 on-call)

- Manages a rotating 3-region on-call schedule: live shift swaps (instant effect, full history), "currently on-air" status derived purely from server time, structured incident/error logging, and a dev-only audit log of every write action.
- Realtime updates via Supabase Realtime with an automatic 5-second polling fallback and a visible connection-state indicator, so the UI stays correct even on a flaky connection.
- Role-based access (staff / PO / admin / dev) backed by Postgres RLS and a `current_app_role()` function, with auth verified server-side via token introspection (not trusted from a client-supplied cookie claim).

## Scale / rigor signals

- 4-package monorepo, 28 applied database migrations, ~280 test files across the codebase.
- A dedicated integration-test suite runs the duty module's Postgres functions against a real database (not mocked), covering concurrency and RLS-by-role behavior directly.
- Two independent GitHub Actions pipelines in production (data sync + data-lifecycle maintenance), both with their own alerting on failure.
