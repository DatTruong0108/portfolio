# 02 — Database Schema & Data Modeling

PostgreSQL, three ordered migrations: (1) schema, indexes, functions and triggers, (2) the template-versioning
function, (3) Row Level Security on every table.

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS {
        uuid id PK
    }
    USERS {
        uuid id PK
        uuid auth_user_id FK "unique, nullable, ON DELETE SET NULL"
        text email UK
        text full_name
        text display_name
        enum role "staff | lead | admin"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }
    TASKS {
        uuid id PK
        text name "unique case-insensitive among live rows"
        int sort_order
        uuid created_by FK
        timestamptz deleted_at "soft delete"
        uuid deleted_by FK
        timestamptz created_at
        timestamptz updated_at
    }
    ASSIGNMENTS {
        uuid id PK
        uuid user_id FK
        uuid task_id FK
        uuid assigned_by FK
        timestamptz created_at
    }
    TASK_TEMPLATES {
        uuid id PK
        uuid task_id FK
        text task_name "snapshot"
        uuid owner_id FK
        text owner_email "snapshot"
        jsonb steps "array of strings"
        int version
        boolean is_active "one active row per task and owner"
        uuid created_by FK
        timestamptz created_at
    }
    WORKLOGS {
        uuid id PK
        uuid user_id FK "record owner"
        uuid task_id FK
        text task_name "snapshot"
        date work_date "derived by DB function"
        text task_title
        timestamptz started_at
        timestamptz ended_at
        int paused_seconds "CHECK >= 0"
        int duration_seconds "CHECK >= 0"
        uuid template_id FK "exact template version used"
        text report
        jsonb links "array of https URLs"
        text note
        boolean is_proxy
        uuid created_by FK "actor who saved"
        jsonb edited_fields "array of field names"
        uuid edited_by FK
        timestamptz edited_at
        timestamptz deleted_at "soft delete"
        uuid deleted_by FK
        timestamptz created_at
        timestamptz updated_at "bumped by trigger"
    }
    AUDIT_LOGS {
        uuid id PK
        uuid actor_id FK
        text action "namespaced, e.g. worklog.update"
        text target_type
        uuid target_id "no FK, polymorphic"
        text detail "human readable"
        timestamptz created_at
    }

    AUTH_USERS |o--o| USERS : "identity link"
    USERS ||--o{ ASSIGNMENTS : "is assigned"
    TASKS ||--o{ ASSIGNMENTS : "is granted via"
    TASKS ||--o{ TASK_TEMPLATES : "has versions"
    USERS ||--o{ TASK_TEMPLATES : "owns"
    USERS ||--o{ WORKLOGS : "owns"
    TASKS ||--o{ WORKLOGS : "is logged against"
    TASK_TEMPLATES |o--o{ WORKLOGS : "was used by"
    USERS ||--o{ AUDIT_LOGS : "performs"
```

Additional nullable `created_by`, `edited_by`, `deleted_by` and `assigned_by` columns on `tasks`, `worklogs`,
`assignments` and `task_templates` reference `users(id)`. They are omitted from the diagram for readability.

## 2. Entity Specifications

| Table | Responsibility | Notable constraints |
| --- | --- | --- |
| `users` | Application profile and role for each authenticated identity. Created manually (no self-registration). Linked to the auth provider by `auth_user_id`, **not** by email, so an email change at the identity provider still resolves to the same person. | `email` unique. `auth_user_id` unique, `ON DELETE SET NULL` so removing an auth account does not erase history. |
| `tasks` | Catalog of trackable metric tasks. Soft-deleted so historical logs keep meaning. | Unique index on `lower(name)` **where `deleted_at IS NULL`**: a deleted name may be reused, a live name is case-insensitively unique. |
| `assignments` | Many-to-many grant of a task to a staff member. Hard-deleted on revoke (it is current state, and the revoke is captured in `audit_logs`). | `UNIQUE (user_id, task_id)`. Cascades from both parents. |
| `task_templates` | Versioned checklist for one (task, owner) pair. Append-only: edits create a new version and deactivate the previous one. | Partial unique index `(task_id, owner_id) WHERE is_active` guarantees a single active version. |
| `worklogs` | One record per person x task x working day: timing, derived durations, report, links. Soft-deleted. Snapshots the task name so later renames do not rewrite history. | Partial unique index `(user_id, task_id, work_date) WHERE deleted_at IS NULL`. `CHECK` on both duration columns. |
| `audit_logs` | Append-only record of manual interventions. `target_id` is intentionally not a foreign key so entries survive deletion of their subject. | Descending index on `created_at`. No update or delete path in the application. |

**Enum.** `user_role` is a native Postgres enum, so invalid roles are impossible at the storage layer.

**Database functions and triggers**

| Object | Purpose |
| --- | --- |
| `business_date(at timestamptz default now())` | `STABLE` SQL function returning the working day for an instant. The day rolls over at a fixed cutoff offset in the operating timezone, so a 07:59 entry still belongs to the previous day. It is the **only** place the working day is computed. |
| `touch_updated_at()` + `BEFORE UPDATE` triggers | Maintain `updated_at` on `users`, `tasks`, `worklogs`. The column doubles as the optimistic-lock token. |
| `bump_task_template(task, owner, steps, actor)` | PL/pgSQL, `SET search_path = ''`. Validates input, takes an advisory lock, deactivates the current version, inserts the next. Returns the new id. |

## 3. Data Engineering & Performance Patterns

### 3.1 Integrity enforced by indexes, not by application code

| Rule | Mechanism | Application cooperation |
| --- | --- | --- |
| One log per person x task x day | Partial unique index on live rows | The action does **not** pre-read "does one exist". It inserts, and maps SQLSTATE `23505` to a friendly conflict. This removes a round trip and a race window. |
| Unique live task names, case-insensitive | Functional partial unique index `lower(name) WHERE deleted_at IS NULL` | Bulk create does a pre-check (to name the offending entries) **and** maps `23505` for the race. |
| Single active template per pair | Partial unique index `WHERE is_active` | Used together with the advisory lock (below). |

Partial indexes keep the indexes small and make "deleted rows do not count" a property of the schema.

### 3.2 `jsonb` usage

| Column | Shape | Handling |
| --- | --- | --- |
| `task_templates.steps` | `["step one", "step two"]` | The function rejects non-arrays (`22023`). The read layer filters to string elements, because `jsonb` guarantees nothing about element types. |
| `worklogs.links` | Array of HTTPS URLs | Validated and normalized in the action before insert. |
| `worklogs.edited_fields` | Array of field names | Merged (never overwritten) with the previous value on each edit and kept in canonical order, so a later edit cannot erase the trace of an earlier one. Stored for forensics rather than displayed. |

### 3.3 Soft delete

- `tasks` and `worklogs` carry `deleted_at` and `deleted_by`. Two helpers (`aliveTasks`, `aliveWorklogs`) add
  `deleted_at IS NULL`, and a test fails the build if a read bypasses them.
- Task deletion keeps `assignments` and historical logs intact. Matrix queries start from `tasks` and
  join `assignments!inner(...)` so the soft-delete filter applies to the parent instead of the embedded child.
- Snapshot columns (`task_name`, `owner_email`) make logs self-describing after renames and deletions.

### 3.4 Audit trail and write ordering

Writes follow a fixed order: **business write, then audit write**. If the audit insert fails, the business row stays
and the caller receives a `warning`. This is a deliberate trade-off. No distributed transaction is needed, user data
is never lost to a logging failure, and the failure is visible. Audit rows are written only for manual interventions
(proxy entry, edit, delete, assignment change, task create/rename/delete), not for routine self-service saves.

### 3.5 Concurrency and transaction boundaries

| Scenario | Technique |
| --- | --- |
| Concurrent template updates for the same (task, owner) | `pg_advisory_xact_lock(hashtextextended(task || ':' || owner, 0))` serializes the deactivate-and-insert inside one function call, which is one transaction. The lock is released at commit. |
| User saved from a stale view | Application-level `baseVersion` check before the call, since the lock only queues writers and does not know what the user saw. |
| Two leads editing one log | Optimistic locking: `UPDATE ... WHERE id = :id AND deleted_at IS NULL AND updated_at = :read_value`. Zero rows means someone else changed or deleted it. |
| Delete racing with delete | Single `UPDATE ... WHERE deleted_at IS NULL ... RETURNING`: no read-then-write gap, and `RETURNING` supplies the audit text. |
| Bulk task insert | One multi-row `INSERT`, atomic by construction. The follow-up assignment insert is a separate statement whose failure yields a warning rather than a rollback. |

### 3.6 Query optimization

- **Pagination:** `range()` with `count: "exact"` returns rows and total in one request. Ordering is
  `work_date DESC, started_at DESC, id`, with the `id` tie-breaker keeping pages stable. If the range is out of bounds
  (`PGRST103`), a `HEAD` count query clamps to the last page.
- **Joins via foreign-key hints:** display names are fetched with embedded selects (`user:users!<fk_name>(...)`), avoiding N+1 queries.
- **Indexes:** `worklogs (work_date DESC)` for the default history sort, `worklogs (user_id)` for per-person filters,
  `audit_logs (created_at DESC)` for the audit feed.
- **Narrow selects:** the staff list selects only id and display name so colleagues' emails are never sent to the browser.
- **Parallel reads:** independent lookups in an action run concurrently (see `03-sequence-diagrams.md`).

### 3.7 Security posture of the schema

Row Level Security is enabled on all six tables with **no policies**. The privileged server key bypasses RLS and the
public key sees nothing. This closes a gap where tables created without RLS were readable and writable by the
anonymous role through the platform's REST API. A SQL test asserts `relrowsecurity` is true for every application
table, and `bump_task_template` runs as `SECURITY INVOKER`, so the same denial applies if it is called with a public key.
