# 03 — Core End-to-End Workflows

Five workflows were selected because each crosses several trust boundaries or has a non-obvious failure mode.

| # | Workflow | Why it is complex |
| --- | --- | --- |
| 1 | Sign-in and session lifecycle | PKCE flow, allow-list evaluation, cookie handling, transient-outage tolerance |
| 2 | Timer lifecycle (client-side) | Reload, multi-tab, throttled background tabs, working-day expiry |
| 3 | Saving a work log | Server-authoritative time, parallel reads, index-enforced uniqueness, audit-with-warning |
| 4 | Checklist template versioning | Optimistic version check plus advisory-locked transactional bump |
| 5 | Editing a log (lead or admin) | Read-modify-write with optimistic locking, pure diff planner, derived durations |

---

## Workflow 1: Sign-in and session lifecycle

**Context and trigger.** An unauthenticated user opens the app, or an access token (1 hour lifetime) is about to
expire during normal use.

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant B as Browser
    participant PX as proxy.ts
    participant CB as /auth/callback
    participant AU as Auth service
    participant G as Google Identity
    participant DB as PostgreSQL

    U->>B: Open any page
    B->>PX: GET /record
    PX->>AU: getClaims() verify JWT signature
    alt no valid session and auth service healthy
        PX-->>B: 302 to /login
    else auth service temporarily unavailable
        PX-->>B: pass through (page decides)
    end
    U->>B: Click "Sign in with Google"
    B->>AU: Start OAuth (PKCE code challenge, stored in cookie)
    AU->>G: Redirect to consent
    G-->>AU: Authorization code
    AU-->>B: 302 /auth/callback?code=...
    B->>CB: GET /auth/callback
    Note over PX,CB: proxy never touches /auth/* so the PKCE verifier cookie survives
    CB->>CB: Derive public origin, trust forwarded host only if allow-listed
    CB->>AU: exchangeCodeForSession(code)
    alt exchange fails
        CB-->>B: 302 /login?error=failed
    end
    CB->>AU: getUser() re-ask the server, do not trust the exchange payload
    CB->>CB: evaluateAccess(email, loadProfile)
    alt domain not allowed
        CB->>AU: signOut(scope local)
        CB-->>B: 302 /login?error=domain
    else profile lookup throws
        CB->>AU: signOut(scope local)
        CB-->>B: 302 /login?error=failed
    else no profile row
        CB->>DB: SELECT profile WHERE auth_user_id
        DB-->>CB: no rows
        CB->>AU: signOut(scope local)
        CB-->>B: 302 /login?error=no-account
    else profile inactive
        CB->>AU: signOut(scope local)
        CB-->>B: 302 /login?error=inactive
    else allowed
        CB-->>B: 302 safeNextPath(next) or default tab
    end
    Note over B,PX: later requests
    B->>PX: GET /history
    PX->>AU: getClaims() refresh token if near expiry
    PX-->>B: response with refreshed Set-Cookie and cache headers
    Note over PX,DB: the page then calls getCurrentUser(), which re-resolves the profile row on every request
```

**Walkthrough**

1. `proxy.ts` validates the JWT signature (JWKS) and refreshes cookies. Server Components cannot write cookies, so
   without this step users would be ejected hourly.
2. The callback exchanges the one-time code. It then **re-queries** the auth server for the user instead of trusting
   the exchange payload.
3. `evaluateAccess` runs the same pure policy used on every later request: domain, then profile exists, then active.
4. Any denial signs out locally *immediately*, so no half-authorized session remains.
5. `next` is accepted only as a single-slash internal path (no `//`, `/\`, or control characters), which prevents open redirects.

**Failure and recovery notes**

- *Stale or corrupt session cookie plus PKCE.* If the proxy touched `/auth/*`, a corrupt old cookie could cause it to
  clear the code-verifier cookies and the exchange would fail. The proxy therefore exempts `/auth/*` entirely (covered by a regression test).
- *Auth outage.* `authUnavailable` (network, 429, 5xx) is distinguished from "no session", so signed-in users are not redirected to the login page during a provider blip.
- *Denied but signed in.* Server Components cannot clear cookies, so they redirect to `/auth/exit`, a route handler
  that signs out and shows the reason.
- *Spoofed `X-Forwarded-Host`.* Honored only if it equals the request host or matches the platform's default domain pattern.

---

## Workflow 2: Timer lifecycle (client-side state machine)

**Context and trigger.** A staff member selects a task. Leads and admins use a different start mode
(`onFirstInput`) because they often browse or enter on behalf of others, so their timer starts at the first keystroke.

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant UI as Form component
    participant C as WorkTimerController
    participant LS as localStorage
    participant T as Other tab

    U->>UI: Select task
    UI->>C: init()
    C->>LS: readTimer(key = user + task)
    alt stored state exists and workDate matches
        C->>C: restoreTimer() force paused
        C-->>UI: snapshot paused, autoPaused = true
        UI-->>U: Prompt to press Resume
    else stored state belongs to an older working day
        C->>LS: clearTimer()
        C-->>UI: idle or start from zero by mode
    else nothing stored
        C->>C: startTimer(now, workDate from server)
        C->>LS: writeTimer()
        C-->>UI: snapshot running
    end

    loop every second and when tab becomes visible
        UI->>C: tick()
        C->>C: elapsed = base + (now - runningSince)
        C-->>UI: new snapshot only if displayed value changed
    end
    loop periodic checkpoint, tab hidden, pagehide
        UI->>C: checkpoint()
        C->>LS: persist folded elapsed, move runningSince to now
    end

    U->>UI: Pause
    UI->>C: pause()
    C->>LS: persist paused state
    U->>UI: Close tab or reload
    UI->>C: pauseForLeaving() sets autoPaused
    C->>LS: persist paused state

    T-->>C: storage event, key removed
    C->>C: discard() permanently disable this controller

    U->>UI: Save
    UI->>C: finish() pause and read startedAt + elapsed in one read
    C-->>UI: startedAt, elapsedSeconds, wasRunning
    Note over UI: Call server action, see Workflow 3
    alt save succeeded
        UI->>C: complete(finished)
        C->>LS: clearTimer()
        C-->>UI: snapshot saved, frozen
    else save failed
        UI->>C: resume() only if wasRunning
    end
```

**Walkthrough**

1. **No tick accumulation.** Elapsed time is `base + (now - runningSince)` computed on demand. Browsers throttle
   `setInterval` in hidden tabs, so counting ticks would under-count.
2. **Reload is always a pause.** The gap while the page was closed must not count as work. The `autoPaused` flag exists so the UI can nag the user, because forgetting to resume once produced a real log with zero duration and all time marked as paused.
3. **Single read at save.** `finish()` pauses and reads the displayed seconds in one step, so the number the user sees and the number sent are identical.
4. **Cross-tab consistency.** The `storage` event (fired only in *other* tabs) disables the controller if its key was removed, and `update()` skips writes when the state object is unchanged, so a no-op checkpoint cannot resurrect a discarded timer.
5. **Corrupt storage is harmless.** `readTimer` validates shape and returns `null` for anything malformed, and all storage calls swallow exceptions (private mode, quota).

**Failure and recovery notes**

- A save that fails restores the previous running state only if it was running, preserving a deliberate pause.
- The working day stored with the timer is *issued by the server*. A mismatch with the current working day expires the saved progress, preventing yesterday's session from being saved into today.
- A "paused too long" dialog at Save time (paused at least 60 seconds and longer than active time) catches the reload-while-working mistake before it is saved.

---

## Workflow 3: Saving a work log

**Context and trigger.** The user presses Save. A lead or admin may be saving **on behalf of** a staff member (proxy entry).

```mermaid
sequenceDiagram
    autonumber
    participant UI as Form + timer controller
    participant SA as saveWorklogAction
    participant GD as Guards
    participant DB as PostgreSQL
    participant AU as writeAudit

    UI->>SA: ownerId, taskId, templateVersion, text fields, startedAt, elapsedSeconds
    SA->>GD: getCurrentUser()
    SA->>GD: requireCanRecordFor(user, ownerId)
    alt not manager and ownerId differs from user
        SA-->>UI: ok false, FORBIDDEN message
    end
    SA->>SA: typeof and UUID checks, requireText, parseLinks, length limits
    alt invalid
        SA-->>UI: ok false, VALIDATION message
    end
    par independent reads in parallel
        SA->>DB: rpc business_date(startedAt)
    and
        SA->>DB: list active staff
    and
        SA->>DB: tasks assigned to owner (alive only)
    and
        SA->>DB: active template for task + owner
    end
    DB-->>SA: workDate, staff, tasks, template
    SA->>SA: endedAt = server now, wall = endedAt - startedAt
    alt wall below minus 5 s or above 24 h
        SA-->>UI: ok false, "start time invalid, reload"
    end
    SA->>SA: duration = min(elapsed, max(0, wall)), paused = wall - duration
    SA->>SA: owner is active staff? task still assigned? template has steps?
    alt template version differs from what user saw
        SA-->>UI: ok false, CONFLICT "checklist changed"
    end
    SA->>DB: INSERT worklogs (derived fields, template_id, is_proxy)
    alt unique index violation 23505
        DB-->>SA: error 23505
        SA-->>UI: ok false, CONFLICT "already logged today"
    else other database error
        SA-->>UI: ok false, generic message (cause logged)
    end
    DB-->>SA: new id
    opt is_proxy
        SA->>AU: worklog.proxy_create
        AU->>DB: INSERT audit_logs
        alt audit insert fails
            AU-->>SA: false
            SA-->>UI: ok true, warning
        end
    end
    SA->>SA: revalidatePath(/record)
    SA-->>UI: ok true, endedAt, durationSeconds, pausedSeconds
    UI->>UI: controller.complete(), freeze timer, clear storage
```

**Walkthrough**

1. **Authorize first, validate second, read third.** No database call happens before the guard passes.
2. **Parallel reads.** Four independent lookups run through `Promise.all` because the app host and database are in
   different regions and each round trip is expensive. Results are still *checked in the original order*, so users see the same error messages as in a serial version.
3. **Server-authoritative time.** The client's `endedAt` does not exist. Duration is capped by wall time, and paused time is the remainder, giving the invariant `ended - started = duration + paused`.
4. **No existence pre-check.** The partial unique index is the arbiter. The action converts `23505` to a friendly conflict.
5. **Audit after write.** The business row is committed first. A failing audit write degrades to a `warning` the UI must display.

**Failure and recovery notes**

| Failure | Behavior |
| --- | --- |
| Browser clock ahead of server by a few seconds | Tolerated up to 5 s. `started_at` is clamped so it is never after `ended_at`. |
| Timer started a day ago (tab left open) | Rejected (over 24 h). The user is told to reload, which starts a fresh working day. |
| Checklist edited elsewhere after the form loaded | `CONFLICT`. The form shows the new version instead of silently saving against the old one. |
| Two simultaneous saves | One wins, the other gets the duplicate message from the unique index. |
| Audit write fails | Entry is saved, the user sees a warning, and the failure is logged with ids. |
| Task unassigned while the form was open | Rejected with a specific message. |

---

## Workflow 4: Checklist template versioning

**Context and trigger.** A staff member (or a lead on their behalf) edits the checklist steps for one task and presses
Update. Steps are versioned so that every historical log still displays the checklist that was in force when it was saved.

```mermaid
sequenceDiagram
    autonumber
    participant UI as Steps editor
    participant SA as updateTemplateAction
    participant DB as PostgreSQL
    participant FN as bump_task_template()

    UI->>SA: taskId, ownerId, steps text, baseVersion
    SA->>SA: getCurrentUser, requireCanRecordFor(owner)
    SA->>SA: validate UUIDs, length cap, parseSteps (min 1 step)
    par
        SA->>DB: list active staff
    and
        SA->>DB: tasks assigned to owner
    and
        SA->>DB: active template for pair
    end
    SA->>SA: owner valid, task still assigned
    alt active.version differs from baseVersion
        SA-->>UI: CONFLICT "someone changed the checklist"
    end
    SA->>FN: rpc(task, owner, steps as jsonb array, actor)
    activate FN
    FN->>FN: reject non-array steps (22023)
    FN->>DB: SELECT task name (P0002 if missing)
    FN->>DB: SELECT owner email (P0002 if missing)
    FN->>DB: pg_advisory_xact_lock(hash of task and owner)
    Note over FN,DB: concurrent callers for the same pair queue here
    FN->>DB: UPDATE templates SET is_active false WHERE pair AND is_active
    FN->>DB: INSERT new row, version = max(version) + 1, is_active true
    DB-->>FN: new id
    deactivate FN
    FN-->>SA: new template id
    alt error code 23505
        SA-->>UI: CONFLICT (lost a race on the active-row index)
    else 22023 or P0002 or 23503
        SA-->>UI: VALIDATION (message without raw ids)
    end
    SA->>SA: revalidatePath(/record)
    SA-->>UI: ok true
    UI->>UI: Clear local draft
```

**Walkthrough**

1. **Two layers of protection against lost updates.** The application compares `baseVersion` with the active version
   (the lock alone only queues writers, it cannot know what the user saw). The function then serializes the swap
   under an advisory lock so two writers never read the same `max(version)`.
2. **Atomic swap.** Deactivate and insert happen in one function call, one transaction, so there is never a moment with zero or two active rows. The partial unique index is the last line of defense.
3. **Raw database messages are never shown.** SQLSTATE codes are mapped to localized domain errors because raw messages contain UUIDs.

**Failure and recovery notes**

- The remaining gap between the version check and the RPC is documented and accepted: if two people click at the same instant, the later write wins and the earlier version remains in history.
- The unsaved draft is stored locally with its `baseVersion` and working day. A mismatch on either discards the draft, so a stale draft cannot overwrite a colleague's newer checklist.
- Saving a log while the draft differs from the saved version is blocked, forcing the user to press Update first, so logs always reference a stored version.

---

## Workflow 5: Editing a log entry (lead or admin)

**Context and trigger.** A lead corrects a log from the History tab. The dialog was opened some time ago, so
another lead may have changed or deleted the same row in the meantime.

```mermaid
sequenceDiagram
    autonumber
    actor L as Lead
    participant UI as Edit dialog
    participant SA as updateWorklogAction
    participant PL as planWorklogEdit (pure)
    participant DB as PostgreSQL
    participant AU as writeAudit

    L->>UI: Open dialog (captures row.updated_at)
    L->>UI: Change fields, Save
    UI->>SA: id, expectedUpdatedAt, workDate, taskId, times, text fields
    SA->>SA: requireCanEditWorklog, validate input
    SA->>DB: SELECT live row incl. updated_at
    alt row missing or soft-deleted
        SA->>SA: revalidatePath(/history)
        SA-->>UI: CONFLICT "already deleted"
    end
    alt row.updated_at differs from expectedUpdatedAt
        SA-->>UI: CONFLICT "changed by someone else"
    end
    opt task changed
        SA->>DB: SELECT new task (alive only)
        DB-->>SA: current name or none
    end
    SA->>PL: current row, edited values
    PL-->>SA: ok + changed fields + patch, or error reason
    alt invalid times or paused time exceeds new gap
        SA-->>UI: VALIDATION
    end
    alt no field changed
        SA-->>UI: ok true, unchanged (no write, no audit)
    end
    opt date or task changed
        SA->>DB: SELECT clash on user + task + date excluding this id
        alt clash found
            SA-->>UI: CONFLICT duplicate
        end
    end
    SA->>DB: UPDATE patch, edited_by, edited_at WHERE id AND deleted_at IS NULL AND updated_at = read value
    alt 0 rows updated
        SA->>SA: revalidatePath(/history)
        SA-->>UI: CONFLICT "changed by someone else"
    else unique violation 23505
        SA-->>UI: CONFLICT duplicate
    end
    Note over DB: trigger sets updated_at = now() on success
    SA->>AU: worklog.update with changed field list
    AU->>DB: INSERT audit_logs
    alt audit fails
        SA-->>UI: ok true, warning
    else audit ok
        SA-->>UI: ok true
    end
    SA->>SA: revalidatePath(/history)
```

**Walkthrough**

1. **Read-modify-write with a compare-and-swap.** The row is read, a pure planner computes the diff, and the
   `UPDATE` is conditional on the exact `updated_at` that was read. Zero affected rows means a concurrent change.
   The trigger bumps `updated_at` on success, so the token rotates automatically.
2. **Planner is pure and exhaustively testable.** It normalizes values (empty note equals null, links compared by order and content, timestamps compared as absolute instants), and returns only changed columns.
3. **Derived duration.** If the gap between start and end changes, `duration = gap - paused_seconds`. `paused_seconds` is never edited. If the new gap is smaller than the recorded pause, the edit is rejected instead of writing a negative duration.
4. **Midnight-spanning shifts.** The calendar date of each timestamp is derived from the *new* working day plus the offset the timestamp already had relative to the *old* working day, so editing one end of a shift that crosses midnight does not shift it by 24 hours. Unchanged times keep their milliseconds, so changing only the date does not alter the duration by a second.
5. **No-op saves are free.** Nothing changed means no write and no audit entry.

**Failure and recovery notes**

- Every conflict path revalidates the page, so the user sees the real current data next to the error message.
- A snapshot `task_name` is rewritten only when the task changes, using the *current* task name. `template_id` never changes on edit.
- Audit failure returns a `warning`, with no rollback of the edit.
