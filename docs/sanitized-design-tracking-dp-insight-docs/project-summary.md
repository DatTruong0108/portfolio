# MetricsLog: Project Summary (Portfolio)

> Sanitized for portfolio use. Product name, organization and domains are replaced with generic equivalents.
> Source: repository history (Dec 2026), `docs/spec.md`, `docs/plan.md`, `docs/decisions.md`.

## 1. Overview

**MetricsLog: Daily Metrics Work Logger** (internal web app, solo full-stack build, 3 working days, Dec 2026)

A QC team of about 6 people tracked daily metrics work in spreadsheets. There was no record of who did what, how long it took, or what changed afterwards, and the lead had no data on real workload. I built an internal app where staff log work against an auto-started timer, and the lead reviews history, assigns tasks and audits edits.

## 2. Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, shadcn/ui on Base UI |
| Backend | Next.js Server Components (reads), Server Actions (writes), `proxy.ts` session refresh |
| Database / Auth | PostgreSQL on Supabase (partial unique indexes, PL/pgSQL, `jsonb`, RLS), Supabase Auth with Google OAuth (PKCE) |
| Infra / CI | Netlify (CLI deploy), GitHub Actions (PR-only, path-filtered), Supabase CLI + Docker for local dev |
| Quality | Vitest (~60 test files), pgTAP, ESLint, Prettier, `tsc`, real-browser checks over Chrome DevTools Protocol |

## 3. Highlight tasks

- **Server-authoritative timer:** elapsed time is recomputed from timestamps, so background-tab throttling can't drift it. The server stamps final times and derives paused time.
- **Concurrency at 3 layers:** partial unique index (one log per person, task and day), optimistic locking on `updated_at`, and a Postgres advisory lock for template versioning.
- **Defense in depth:** RLS enabled on every table with zero policies, a secret key confined to one `server-only` module, and a post-build scanner that fails the deploy if a secret reaches client assets.
- **Tests that enforce architecture:** source-scanning tests fail the build if a Server Action skips its role guard or a query bypasses the soft-delete helpers.
- **Audit trail:** an append-only log of edits, deletes and proxy entries. A failed audit write returns a warning and never rolls back the user's data.
- **Latency optimization:** parallelized independent DB reads and dropped a redundant duplicate-check read, relying on the unique index instead.
- **Resilient UI:** each table has its own `Suspense` and error boundary, out-of-range pagination clamps to the last page, and the sign-in flow has open-redirect and header-spoofing defenses.
- **Delivery:** 118 commits and 9 PRs, 12 recorded architecture decisions (ADRs), and a restricted email allow-list on top of Google sign-in.

### 3.1 Core problems solved

- Replaced untracked spreadsheet work with one-entry-per-day logging and automatic, tamper-resistant time capture.
- Gave the lead real workload data, task assignment and a full audit trail of every change.
- Kept data safe in a public-facing deployment, even with a time-boxed launch.

### 3.2 How I applied AI

- **Planning:** I turned the product spec into a 500-line phased plan with numbered tasks (G1-01 to G3-05), checkpoints and a risk list. I recorded each architectural trade-off as an ADR, including the options rejected.
- **Guardrails:** I configured Claude Code with custom subagents (researcher, reviewer, tester), safety hooks (blocking destructive shell commands, protecting secret files, auto-backup and formatting), and reusable skills for session handoff and pre-PR checks. This made AI output reviewable and repeatable.
- **Implementation:** work went in small commits, one logical change each, with tests alongside every behavior change. A reviewer agent checked each diff before commit.
- **Debugging:** for a redirect bug on production, AI helped isolate the cause by testing a minimal Next.js app. That showed the framework was not at fault, so I fixed it at the proxy layer and logged the decision (D-012). I also used it to find and fix a pause-time calculation bug and stale Server Action errors after deploys.
- **Optimization:** I used AI to trace sequential DB round trips across regions and parallelize them (D-007). I also had it analyze the hosting bill: 98% of credits came from production deploys, not traffic. That led to a deploy-cadence policy instead of premature code tuning.

## Items to verify before publishing

- **Duration:** "3 working days" is based on the spec date (2026-12-02) to the last commit (2026-12-07).
- **Team size:** "~6" follows the spec (5 QC staff and 1 lead).
