# Proposed plan
### Phase 1 — Data only, no component changes

- Correct the Nam Viet summary, for example "Joined the Dev team and own three production products", and drop the "four" and "through probation" claims.
- Wire the contact hrefs to `GITHUB_URL` and `LINKEDIN_URL`, and derive the displayed values from the same constants.
- Reorder each project's highlights so the headline outcomes come first. I'd merge overlapping bullets, such as the three auth, cache and throttle bullets in Analyrics. I would delete nothing that carries a fact.
- Add skill chips using `matches`, so `tech` stays untouched: `LLM & Gemini` (matches LLM and Gemini), `Supabase`, and `Jest / Vitest`.
- Update the About paragraph 2 and `SITE.description` to mention the data and real-time work. The prototype copy is signed off, so I'd show you the exact wording first.


### Phase 2 — Small schema and component change (needs your OK)

- Add an optional `stats?: string[]` to `Project`, with at most 3 sourced facts per project.
    - It would show as a line on the card and a row at the top of the modal.
    - Example for Backlinks: "5 Google Sheets → ~10 dashboards", "28 migrations · ~280 tests", "Solo build, live in production"
    - Every number would come only from your docs. Nothing gets invented.
- In the modal, show the first 4 highlights and put the rest under a native `<details>` ("more details"). That works without JavaScript and keeps the text crawlable.


### Phase 3 — Covers (needs input from you)

- I can't invent screenshots. Please send real ones in 920×460, or tell me which projects have nothing safe to show.
- For the Backlinks platform, a screenshot may expose internal data. I'd build a data-flow diagram cover (Sheets → sync → Postgres → dashboards, with the roster alongside) using the same HTML-to-PNG pipeline as `og.png`.
- I'd update each alt text to match.


### Phase 4 — Verify

- Run `npm run build`.
- Screenshot the page at 360px and desktop in both themes.
- Check that the new text keeps contrast on the card surfaces.


## What I need from you
1. Do you approve Phase 1, and the Nam Viet wording in point 6?
2. Do you approve the `stats` field and the collapsed highlights in Phase 2? The `Project` type and the modal change.
3. Should I move Analyrics up, perhaps to position 2 or 3? CLAUDE.md fixes the order, so I won't change it without your word.
4. Are the GitHub and LinkedIn URLs in the file final? And do you want to keep your phone number public on the page?
5. For Phase 3: which screenshots can you provide, and is a diagram cover acceptable for the Backlinks platform?