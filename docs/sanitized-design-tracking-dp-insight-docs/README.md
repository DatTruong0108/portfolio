# MetricsLog — Daily Metrics Work Logger

> Sanitized portfolio documentation. The product name, organization, domains, role titles, route names and
> localized UI strings have been replaced with generic equivalents. Architecture, data model, concurrency
> strategy and engineering complexity are preserved as implemented.

## 1. Project Summary

**Problem.** A small quality-control team records, every working day, how long each assigned metrics-tracking task
took and what was done. Spreadsheets gave no reliable time capture (people forgot to start/stop a stopwatch), allowed
duplicate or overwritten entries, and left no trace of who edited what after the fact.

**Target users**

| Role | Capabilities |
| --- | --- |
| `staff` | Pick an assigned task, work against an auto-started timer, save one log entry per task per working day. Read-only history. |
| `lead` | Everything `staff` can do on behalf of others (proxy entry), plus edit/delete log entries and manage tasks and assignments. |
| `admin` | Same as `lead`, plus operational ownership (user provisioning, deployment). |

**Core capabilities**

- **Timer-backed work logging** — the timer starts when a task is selected, survives reloads and multi-tab use, and
  subtracts paused time. The server, not the browser, decides the final timestamps and durations.
- **One entry per person x task x working day**, enforced by a partial unique index (not by application code alone).
- **Versioned checklist templates** per person x task; every saved log points at the exact template version it used.
- **History with audit trail** — filterable, paginated log table plus an append-only audit table of every manual edit,
  delete, proxy entry and assignment change.
- **Assignment matrix** — leads grant/revoke tasks per person, bulk-add, rename and soft-delete tasks.
- **Allow-list authentication** — Google sign-in restricted to a corporate domain *and* to pre-provisioned accounts.

## 2. Tech Stack Matrix

| Category | Technology | Architectural rationale |
| --- | --- | --- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript (strict) | Server Components do the reads, so the browser receives rendered rows and no data-access code. Streaming with `Suspense` lets each table load independently. |
| | Tailwind CSS 4, shadcn/ui on `@base-ui/react`, `class-variance-authority`, `lucide-react` | Accessible unstyled primitives plus utility CSS: no custom design system to maintain for an internal tool. |
| | `react-hot-toast` | Lightweight feedback channel for Server Action results, including non-fatal `warning` outcomes. |
| | Browser `localStorage` + `useSyncExternalStore` | Timer and unsaved checklist drafts survive reload without a server round trip. |
| **Backend** | Next.js Server Actions (all writes) and Server Components (all reads) | One deployable unit, no separate REST layer. Actions return a typed `ActionResult` instead of throwing across the wire. |
| | Next.js Route Handlers (`/auth/*` only) | Only the OAuth callback and sign-out need an HTTP endpoint, because they must set and clear cookies. |
| | Next.js `proxy.ts` (formerly middleware) | Refreshes the session cookie and redirects anonymous users. Explicitly **not** the security boundary. |
| **Database / Cache** | PostgreSQL (Supabase) with `jsonb`, partial unique indexes, triggers, advisory locks, PL/pgSQL | Integrity rules (one log per day, one active template) live in the database so they hold under concurrency. |
| | Row Level Security enabled with **zero policies** | Defense in depth: the public key shipped to browsers can read nothing, whatever the application does. |
| | React `cache()` (per-request memoization) and `revalidatePath` | De-duplicates identical queries within one render pass and invalidates precisely after writes. No external cache needed at this scale. |
| **Auth** | Supabase Auth, Google OAuth (PKCE), JWT verified with `getClaims()` | Signature-checked claims avoid a network call to the auth server on every navigation. |
| **Infrastructure / CI-CD** | Netlify (CLI deploy, Next.js adapter) | Zero-ops hosting for a low-traffic internal app. Build command chains a secret-leak scan after `next build`. |
| | Supabase CLI + Docker (local), SQL migrations | Reproducible local database with the same migrations as production. |
| | GitHub Actions | PR-only, path-filtered (docs-only PRs skip heavy jobs), concurrency-cancelled to conserve free-tier minutes. |
| **Quality tooling** | Vitest 5 (about 60 test files), ESLint 10, Prettier, `tsc --noEmit` | Includes *source-scanning architecture tests* (see Highlights). |
| | pgTAP-style SQL tests | Assert RLS is on for every table and that the template-versioning function behaves. |
| | Scripted real-browser checks over the Chrome DevTools Protocol | Chosen over jsdom for client components (rationale in the decisions table of `01-system-architecture.md`). |
| **Third-party integrations** | Google Identity (via Supabase Auth) | Single sign-on without storing passwords. |

## 3. Key Engineering Highlights

- **Server-authoritative time.** The browser sends only `startedAt` and `elapsedSeconds`. The server fetches the
  working-day from a database function, stamps `ended_at` itself, clamps clock skew, and derives
  `paused = wall - elapsed`, so `ended - started = duration + paused` always holds.
- **Timer that cannot drift.** Elapsed time is recomputed from timestamps on every render instead of accumulated per
  tick, so background-tab throttling does not lose time. A framework-free controller class is exposed through
  `useSyncExternalStore`, which makes the whole state machine unit-testable.
- **Concurrency handled at three layers**: a partial unique index (final arbiter), optimistic concurrency on
  `updated_at` (conditional `UPDATE ... WHERE updated_at = :read`), and a transaction-scoped Postgres advisory lock
  for template version bumps.
- **Failure-tolerant audit trail.** Business write first, audit write second. If the audit insert fails the action
  returns `{ ok: true, warning }` and never swallows the failure or rolls back the user's data.
- **Soft delete that cannot be forgotten.** Reads go through `aliveTasks` / `aliveWorklogs` helpers, and a test scans
  the source tree and fails the build if any `from("tasks"|"worklogs").select(...)` bypasses them.
- **Authorization enforced by test.** A source-scanning test requires that every exported Server Action calls a
  `require*` guard before any other `await` except fetching the current user.
- **Secret-boundary enforcement.** The service-level database key is read in exactly one module marked
  `server-only`. A post-build scanner inspects client assets and prerendered HTML/RSC payloads (including base64 JWT
  alignments) and fails the deploy on any trace. Only variable *names* are ever printed.
- **Latency-aware writes.** Independent reads inside an action run in `Promise.all` (the app host and database sit
  in different regions, so serial round trips add up). The duplicate check is deliberately left to the unique index
  instead of an extra read.
- **Pagination that never errors.** An out-of-range page (hand-edited URL or last row deleted) triggers a
  count-and-clamp fallback to the last page instead of a failed request.
- **Isolated failure domains in the UI.** Each table sits inside its own `Suspense` plus error boundary keyed by its
  filters, so one failed query does not blank the page, and the boundary resets when filters change.
- **Open-redirect and header-spoofing defenses** in the sign-in flow (`next` path allow-listing, trusted
  `x-forwarded-host` validation, URL cloning instead of string concatenation).

## 4. Documentation Index

| Document | Contents |
| --- | --- |
| [01-system-architecture.md](01-system-architecture.md) | High-level architecture diagram, annotated repository tree, auth/RBAC, error handling, validation, caching and logging. |
| [02-erd.md](02-erd.md) | Entity-relationship diagram, table specifications, indexing, `jsonb` usage, soft delete, audit and transaction patterns. |
| [03-sequence-diagrams.md](03-sequence-diagrams.md) | Five end-to-end workflows: sign-in, timer lifecycle, saving a log, template versioning, editing a log. |
| [04-code-snippets.md](04-code-snippets.md) | Five sanitized code excerpts with context, problem, code and takeaways. |
