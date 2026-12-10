# 01 — System Architecture & Module Design

## 1. High-Level Architecture

The system is a single Next.js deployment. There is no separate API server and no background worker: reads happen in
Server Components, writes in Server Actions, and the only HTTP endpoints are the two OAuth route handlers. All
persistent state lives in a managed PostgreSQL instance; the only client-side persistence is `localStorage`.

```mermaid
flowchart TD
    subgraph Client["Browser"]
        UI["React UI<br/>Record / History / Assignments tabs"]
        TC["WorkTimerController<br/>pure TS state machine"]
        LS[("localStorage<br/>timer + checklist drafts")]
        UI --> TC
        TC <--> LS
    end

    subgraph Edge["Hosting platform: Netlify with Next.js adapter"]
        PX["proxy.ts<br/>refresh session cookie, redirect anonymous"]
        subgraph App["Next.js App Router runtime"]
            SC["Server Components<br/>reads, per-request cache"]
            SA["Server Actions<br/>all writes"]
            RH["Route Handlers<br/>/auth/callback, /auth/exit"]
            GD["Guard layer<br/>getCurrentUser + require* checks"]
            AUD["Audit writer<br/>append-only, failure-tolerant"]
        end
        PX --> SC
        PX --> SA
    end

    subgraph Data["Managed PostgreSQL platform"]
        AUTH["Auth service<br/>Google OAuth, JWT issuing"]
        DB[("PostgreSQL<br/>6 tables, RLS on, no policies")]
        FN["PL/pgSQL functions<br/>business_date, bump_task_template"]
        DB --- FN
    end

    GOOG["Google Identity"]
    CI["GitHub Actions<br/>lint, typecheck, test, build"]
    SCAN["check-client-bundle<br/>post-build secret scan"]

    UI -->|navigate| PX
    UI -->|invoke action| PX
    UI -->|sign in redirect| AUTH
    AUTH <--> GOOG
    AUTH -->|code + redirect| RH
    RH -->|exchange code| AUTH
    SC --> GD
    SA --> GD
    GD -->|verify JWT claims via JWKS| AUTH
    GD -->|service key, profile lookup| DB
    SC -->|service key, reads| DB
    SA -->|service key, writes + rpc| DB
    SA --> AUD
    AUD -->|insert audit row| DB
    CI -.->|pull request| App
    SCAN -.->|fails deploy on key leak| Edge
```

**Key architectural decisions**

| Decision | Rationale |
| --- | --- |
| All data access uses a server-only privileged key; the browser holds only a public key. | One authorization point (the guard layer) instead of duplicated policy logic in SQL and TypeScript. RLS is enabled with no policies as a deny-all backstop. |
| Identity is verified from signed JWT claims, then re-resolved against the application `users` table on every request. | A deactivated or deleted account loses access immediately, without waiting for token expiry. |
| Tabs are routes; filter and pagination state live in `searchParams`. | Shareable, reloadable URLs and server-rendered state with no client state library. |
| No jsdom. Client components are covered by scripted real-browser checks; logic is extracted into pure modules and unit-tested. | jsdom diverges from real layout, focus and storage behavior. Pure extraction gives fast tests for the logic that matters. |
| Migrations may contain PL/pgSQL functions. | Multi-statement atomic operations (template version bump) are safer inside one transaction than as several client calls. |

## 2. Repository & Module Breakdown

Route segment names are localized in the source; they are shown translated here.

```text
.
├── src/
│   ├── proxy.ts                       # Session refresh + anonymous redirect (convenience layer, not the security boundary)
│   ├── app/                           # Routing only: thin pages that compose feature components
│   │   ├── (app)/                     # Authenticated route group
│   │   │   ├── layout.tsx             # requirePageUser() once, renders shell and role-aware tabs
│   │   │   ├── record/                # Tab 1: timer + log form (page, loading.tsx)
│   │   │   ├── history/               # Tab 2: filters, log table, audit table (page, loading.tsx, error.tsx)
│   │   │   └── assignments/           # Tab 3: assignment matrix (managers only)
│   │   ├── auth/callback/route.ts     # OAuth code exchange, then access evaluation
│   │   ├── auth/exit/route.ts         # Sign-out for denied users (route handlers can clear cookies)
│   │   └── login/page.tsx             # Public sign-in page
│   ├── features/                      # Feature-first modules: UI, queries, actions, types colocated
│   │   ├── worklog/
│   │   │   ├── actions.ts             # saveWorklogAction, updateTemplateAction
│   │   │   ├── queries.ts             # read-only data access
│   │   │   ├── timer/                 # timer-math (pure), timer-state (pure), timer-storage, timer-controller (class), hook, provider
│   │   │   ├── steps-draft.ts         # Unsaved checklist draft, bound to template version + working day
│   │   │   └── components/            # Form, pickers, dialogs, read-only banner
│   │   ├── history/
│   │   │   ├── actions.ts             # updateWorklogAction (optimistic lock), deleteWorklogAction (soft delete)
│   │   │   ├── worklog-edit.ts        # Pure edit planner: diff, derived duration, validation
│   │   │   ├── search-params.ts       # URL query parsing with role-based defaults
│   │   │   ├── audit-range.ts         # Calendar range to timestamp bounds
│   │   │   └── queries.ts             # Paged reads with out-of-range fallback
│   │   ├── assignment/                # grant/revoke, bulk create, rename, soft delete
│   │   └── auth/                      # Login card
│   ├── components/                    # Shared UI only (shell, pager, busy button, error boundary, ui primitives)
│   └── lib/
│       ├── auth/                      # session.ts (getCurrentUser), access.ts (pure policy), guard.ts (require*), domain.ts, redirect.ts
│       ├── supabase/                  # server.ts (privileged, server-only), auth-server.ts (cookie client, public key), proxy-session.ts, generated types
│       ├── db/                        # alive.ts (soft-delete helpers), business-date.ts (calls DB function)
│       ├── audit/                     # write-audit.ts, detail.ts (message builders), labels.ts
│       ├── errors.ts                  # AppError, ActionResult, toActionResult
│       ├── validate.ts                # Boundary validation primitives
│       └── format/                    # Date and duration formatting
├── supabase/
│   ├── migrations/                    # 3 migrations: schema, bump_task_template(), enable RLS
│   ├── tests/database/                # SQL tests (RLS enabled on all tables, template versioning)
│   └── seed*.sql                      # Local seed and fixture data
├── tests/                             # ~60 Vitest files, including source-scanning architecture tests
├── scripts/
│   ├── check-client-bundle.mjs        # Post-build leak scanner
│   └── checkpoint/                    # Real-browser scenario scripts over CDP
├── netlify.toml                       # build = next build && bundle scan
└── .github/workflows/                 # PR-only CI with path filtering
```

**Separation of concerns**

| Layer | Rule |
| --- | --- |
| `app/` | Routing and composition only. No queries, no business rules. |
| `features/*/queries.ts` | Read-only, `server-only`, throws a generic `Error` with the original as `cause`. |
| `features/*/actions.ts` | `"use server"`. Fixed order: authenticate, authorize, validate, read, check invariants, write, audit, revalidate. |
| Pure modules (`timer-math`, `worklog-edit`, `access`, `search-params`) | No I/O. These carry the complex logic and are tested exhaustively. |
| `lib/auth/access.ts` | One pure function decides "may this identity enter", shared by sign-in and every later request. |

## 3. Cross-Cutting Concerns

### 3.1 Authentication and RBAC

```mermaid
flowchart TD
    REQ["Incoming request"] --> PX{"proxy.ts<br/>session claims valid?"}
    PX -->|"no, and auth service healthy"| LOGIN["Redirect to login"]
    PX -->|"auth service unavailable"| PASS["Pass through,<br/>page decides"]
    PX -->|yes| PAGE["Page or Server Action"]
    PASS --> PAGE
    PAGE --> GCU["getCurrentUser, memoized per request"]
    GCU --> CL["auth.getClaims, JWKS signature check"]
    CL --> EA["evaluateAccess"]
    EA --> D1{"email domain allowed?"}
    D1 -->|no| DENY["AccessDeniedError, reason=domain"]
    D1 -->|yes| D2{"profile row exists?"}
    D2 -->|no| DENY2["AccessDeniedError, reason=no-account"]
    D2 -->|yes| D3{"profile active?"}
    D3 -->|no| DENY3["AccessDeniedError, reason=inactive"]
    D3 -->|yes| OK["CurrentUser: id, role"]
    OK --> RQ["require* guard: manager, record-for, edit-log"]
```

- **Two-factor allow-list.** The email must belong to the allowed domain (exact match on the part after `@`, defeating
  `x@evil-example.com` and `x@example.com.evil.net`) **and** a profile row must already exist. The app never
  auto-provisions users, and sign-up is disabled on the auth service.
- **Ordering avoids information leaks.** The domain is checked before any database read, so an outside account cannot
  learn whether an address is on the roster.
- **Resilience.** Network errors, 429 and 5xx from the auth service are surfaced as infrastructure errors, never as
  "signed out", so a transient outage does not eject users.
- **Authorization is enforced in every action.** Hiding buttons is cosmetic. Guards: `requireManager`,
  `requireCanRecordFor(user, ownerId)` (staff only for themselves, managers for anyone), `requireCanEditWorklog`.
  An architecture test enforces that each Server Action calls a guard before any other `await` beyond fetching the user.
- **Why actions re-check despite `proxy.ts`.** Server Actions are POSTs that a path matcher can miss, and the proxy
  deliberately lets them through (an HTML redirect would corrupt an action response). The proxy is a convenience layer.

### 3.2 Error handling

| Mechanism | Behavior |
| --- | --- |
| `AppError(code, message)` | Codes `UNAUTHENTICATED`, `FORBIDDEN`, `CONFLICT`, `VALIDATION`. Messages are user-safe and shown verbatim. |
| `toActionResult(e)` | Converts a thrown error to `{ ok: false, message }`. Non-`AppError` values are logged server-side and replaced by a generic message, so internals (such as database identifiers) never reach the UI. |
| `ActionResult<T>` | `{ ok: true, warning? } & T` or `{ ok: false, message }`. The optional `warning` represents "primary work done, secondary step failed". |
| Database error mapping | Postgres SQLSTATE codes are translated to domain errors: `23505` to `CONFLICT`, `22023`/`P0002`/`23503` to `VALIDATION`. |
| UI containment | Per-section error boundary plus `Suspense`, keyed by filter state so a recovered query clears the error. |
| Network failure | A shared client-side message when the action call itself throws. |

### 3.3 Validation

- Validation happens at the action boundary. Input arrives from the client, so its *types* are not trusted either
  (an action may be invoked directly): each field is checked with `typeof`, `isUuid`, `Number.isInteger`.
- Primitives in `validate.ts`: `requireText(value, label, max)`, `parseLinks` (HTTPS only, max count, max length, no
  whitespace, parseable URL), `parseSteps`, `isUuid`. Limits are shared constants so client `maxlength` and server
  checks cannot diverge.
- Date/time strings are matched against strict patterns before reaching the database, so values such as `now` or
  `infinity` can never be forwarded.
- Derived values are computed on the server and never accepted from the client (`duration`, `paused`, `work_date`).

### 3.4 Caching and revalidation

| Layer | Technique |
| --- | --- |
| Per request | React `cache()` memoizes `getCurrentUser()` and the paged table queries. The table and its pager read the same page with one query. Cached functions take primitive arguments because `cache` compares with `Object.is`. |
| Per navigation | Assigned tasks for all staff are loaded once into the Record tab, so switching person is a client-side operation. |
| After writes | `revalidatePath` for every screen that displays the changed entity (for example, renaming a task revalidates all three tabs). |
| CDN safety | `Set-Cookie` and `cache-control` headers are propagated through proxy redirects so a CDN cannot serve one user's session cookie to another. |
| Client | `localStorage` keys are namespaced by person and task, validated on read, and expire when the working day changes. |

### 3.5 Logging and observability

- Server logs record action names, internal ids and error causes. They never record tokens, cookie values, key values
  or email addresses (OAuth failures log only the provider error code and cookie *names*).
- Business auditing is a first-class table (`audit_logs`) with human-readable detail built by pure functions, and a
  history tab exposes it to all roles read-only.
- Audit failure is logged with action, actor and target ids and surfaced to the user as a warning.

### 3.6 Build-time and deploy-time safeguards

| Safeguard | What it prevents |
| --- | --- |
| `server-only` import in the privileged client module | Accidental import into a client component. |
| Test scanning the tree for the privileged key variable name | Use outside the single allowed module. |
| `check-client-bundle` after `next build` | Key material in static assets or prerendered HTML/RSC, including JWT-shaped values in three base64 alignments. A `--prod` flag also fails if the bundle points at a local database. |
| Path-filtered, PR-only CI with concurrency cancellation | Wasted CI minutes while keeping every code change gated. |
