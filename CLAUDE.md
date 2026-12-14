# Portfolio — Truong Tan Dat

Personal portfolio site. Single-page application, static export, deployed as a static site.
Audience: technical recruiters and hiring managers. Primary job of the page: make someone
want to start a conversation.

## Source material — read before writing any content

- `docs/prototype.html` — approved visual prototype (Tailwind CDN, vanilla JS). The layout,
  copy, interaction behaviour and colour tokens in this file are **already signed off**.
  Port it; do not redesign it from scratch. The owner has since revised some copy (hero right
  column and body, the About quote's position, every project's `stats` and `highlights`): where
  `src/data/portfolio.ts` and the prototype differ, the data file wins.
- `docs/TruongTanDat-CV.pdf` — the CV. Source of truth for roles, dates and tech stacks.
- `docs/Form_-_ĐGTV_-_NamViet.xlsx` — probation evaluation. Source of truth for the two
  company projects done at Nam Viet.

Content rules:
- The **LiveMaster** project is deliberately excluded. Never add it.
- Do not invent metrics, client names, or project outcomes that are not in these documents.
  The one exception is a short list of figures the owner confirmed directly and that are **not**
  in `docs/`, so keep the owner's evidence for them: VOH "100+ articles"; Backlinks "10,000+ rows
  synced daily", "10 dashboards" and the "Oct 2026" start; Space1 "5M+ records"; EveBox "under
  150ms per call (internal testing)" and "bug reports down ~30% vs the prior 2 months (Jira)";
  Analyrics "free-tier Gemini quota". Do not extend this list without the owner.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion · `output: "export"`

Hard constraints:
- Never use `<img>`. Always `next/image` with explicit `width`/`height` or `fill`.
- Static export: no route handlers, no server actions, no `next/headers`. Anything dynamic
  must run on the client.
- No external UI kit. Components are written in this repo. The one exception is **icons**:
  every icon comes from `lucide-react` (`Menu`, `X`, `Sun`, `Moon`, `ChevronLeft`,
  `ChevronRight`), imported by name so the rest of the set is tree-shaken out. Do not
  hand-write an inline `<svg>` icon; if lucide has no fitting glyph, say so rather than
  mixing families. Pass `strokeWidth={1.6}` (lucide defaults to 2, which is too heavy beside
  the hairlines and mono type) and size with `className="h-4 w-4"`.
  Two deliberate non-exceptions: `src/app/icon.svg` (the favicon mark, hand-drawn) and the
  per-project `glyph` characters, which are typography, not icons.
- `cacheComponents` and `partialPrefetching` are **off** in `next.config.ts`. `cacheComponents`
  enables PPR, and `next build` with `output: "export"` fails with
  `Invariant: PPR cannot be enabled in export mode`; `partialPrefetching` cannot be set without
  it. Do not re-add either.

## Design system

Dark is the default theme. Tokens live in `src/app/globals.css` as CSS custom properties and
are exposed to Tailwind (v4) through an `@theme inline` block in the same file. There is no
`tailwind.config.ts`; do not add one.

Tailwind colour names: `canvas` (`--bg-base`), `surface`, `raised`, `line`, `sea`, `sea-deep`,
`leaf`, `leaf-deep`, `sea-text`, `leaf-text`, `ink` (`--text`), `ink-muted` (`--text-muted`).
The page background is
`bg-canvas`, **not** `bg-base`: `text-base` is already Tailwind's font-size utility, so a `base`
colour would clash. The CSS custom property keeps its name `--bg-base`.

| Token | Dark | Light | Role |
|---|---|---|---|
| `--bg-base` | `#05171C` | `#F2F8F7` | page background |
| `--bg-surface` | `#0B2831` | `#FFFFFF` | cards, header |
| `--bg-raised` | `#113845` | `#E6F1F0` | modal, chip hover |
| `--line` | `#1C4F5C` | `#C9DEDC` | borders, dividers |
| `--sea` | `#8FD4E3` | `#1F7D93` | primary accent, links |
| `--sea-deep` | `#3E9CB4` | `#0E5F73` | gradients |
| `--leaf` | `#86D9A8` | `#2B8A61` | secondary accent, CTA |
| `--leaf-deep` | `#3FA877` | `#1C6B4A` | gradients |
| `--sea-text` | = `--sea` | `#1B6F82` | sea-coloured **text** |
| `--leaf-text` | = `--leaf` | `#247351` | leaf-coloured **text**, CTA hover fill |
| `--text` | `#DCEEF0` | `#06232B` | body text |
| `--text-muted` | `#8FAAB0` | `#4A6B72` | secondary text |

**Accent text rule.** Wherever `--sea` or `--leaf` colours *text* (eyebrows, the hero lead,
link hovers, current-nav state, CTA labels, company names, `::selection`), use
`text-sea-text` / `text-leaf-text`, never `text-sea` / `text-leaf`. In dark they alias the
accents; in light the accents fail as text (sea 4.43:1, leaf 3.98:1 on `--bg-base`), so the
`-text` tokens are darkened in HSL lightness only until ≥ 4.5:1 on `--bg-base` (5.37 / 5.36),
`--bg-surface` (5.76 / 5.76), `--bg-raised` (5.00 / 4.99) and the light hero tide (4.54 / 4.54).
Borders, outlines, icons and decorative glyphs keep `--sea` / `--leaf`.

Palette intent: deep water with willow green. Keep it calm — no high-saturation or neon
accents, no pure white on dark.

**Typography:** `Consolas, "JetBrains Mono", "Courier New", ui-monospace, monospace` for
everything. One family only. JetBrains Mono is loaded through `next/font/google` as the
cross-platform fallback, since Consolas only exists on Windows.

Scale: name `clamp(2.4rem, 9vw, 7rem)` (lower bound keeps the name on one line at 360px+ in
JetBrains Mono, which is wider than Consolas) · section heading `clamp(1.7rem, 4vw, 2.6rem)` ·
body `0.9375rem / 1.7` · measure capped at 78ch (`max-w-[78ch]`).

Body copy uses the `text-body` utility (`--text-body: 0.9375rem`, line-height 1.7, defined in
the `@theme` block). Never write `text-[15px]`; use rem so body text follows the user's
browser font-size setting.

**Rhythm.** Section padding uses the `--spacing-section-{sm,md,lg,xl}` scale (fluid `clamp()`,
96 / 128 / 160 / 192px at desktop), never a uniform value: About `sm/md` (attached to the
hero), Projects `lg/lg` on the full-bleed `.projects-plate` band (the centrepiece), Experience
`md/sm`, Skills `sm/md`, Contact `xl` above (the closing pause).

**Hero.** At `lg`+ `.hero-grid` stacks intro + CTAs on the left and puts the proof list on the
right, spanning both rows and top-aligned (`grid-template-rows: auto 1fr`); DOM order stays
intro → proof → CTAs. The right column is `HERO.proof` (three evidence lines) plus
`HERO.status` (availability), a `<ul role="list">` (`.hero-proof`: leaf rule, `.copy-surface`,
no box, no blur). The status line is set apart by a dashed rule and a muted colour because it is
a condition, not an achievement. Keep every line short and keep `HERO.body` from repeating them.
The proof list must never out-weigh the name: shrink the list, never the name. The pull-quote
("An engine moves a car…") no longer lives here: it opens About (`ABOUT.quote`). Name
tracking is `-0.025em` below `md` and `-0.04em` from `md` — measured: at 41.6px Consolas
keeps only 1px between glyphs at `-0.04em`; ≥ 4px everywhere at 112px in both faces.
`text-wrap: balance` on the lead, headings and proof lines (the lead has a ` ` before its dash so a
line never starts with "—"). Primary CTA is filled (`bg-leaf-text`), secondary outline. A
static `.hero::before` light (`--hero-light`) and a zero-width `.hero-caret` after the name,
shown once the decode settles.

**Material.** Raised surfaces share one material: `.material-sm` (chips), `.material` (project
cards, contact grid, skill bubbles), `.material-lg` (modal sheet) — a 1px inner top highlight
plus a soft resting shadow (`--material-*` tokens per theme). Light-theme card hover deepens
it with the sea shadow. The pull-quote (top of About) and the hero proof list are deliberately *not*
material surfaces (they have no box).

**Background layers**, bottom to top: tide gradient, grid, **grain**, cursor spotlight, then
content (`main`, z-10). Grain strength is the single token `--grain-opacity` on `:root`
(0.035, both themes); `0` turns it off. Small muted labels that sit directly on the page
(section index, skills group labels, footer) carry `.copy-surface copy-surface-tight`: with
glow + grain they dropped to 4.31–4.49:1 without it.

**Micro-detail.** Each visible `h2` is preceded by an `aria-hidden` index (`01`–`04`, nav
order, from `SECTIONS` — never typed by hand) and its hairline ends in a node. The left rail
index is a track with a sliding marker; only the current label shows. Carousel dots are 44px
buttons (`aria-current` on the active one) with a `02 / 06` counter; the dot group is `min-w-0 flex-wrap`, so on a phone
(nine dots = 396px > a 335px row at 375px) it wraps onto a second row instead of widening the page. Never let it shrink the
44px buttons. The current role
(`isCurrentRole`: period ends "Present") has a filled timeline node with a halo; past roles are
hollow. The header's bottom border is hidden at the very top of the page (JS only). Mono group
labels use `.mono-label` (0.04em tracking, lowercase).

**Touch targets.** Every link and button has at least a 44×44px hit area: icon buttons are
`h-11 w-11`; smaller visuals use `.touch-target` (invisible `::after` hit area). Keep row gaps
wide enough that extended hit areas never overlap.

**Style direction:** "Terminal × Tide". Terminal vernacular (`// section`, `~/path`,
lowercase nav) over an underwater gradient field. Left-aligned and asymmetric — the page is
not centred. Avoid bento grids, avoid glassmorphism everywhere, avoid ALL-CAPS eyebrow
labels, avoid a `→` glued to every link.

## Signature interactions

These are the reason the page is memorable. Keep all of them when porting.

1. **Cursor spotlight** — a soft radial glow follows the pointer across the whole page, plus
   a tighter per-card glow. Only on `pointer: fine`. Must never wash out text: any element
   carrying body copy sits on its own surface above the glow.
   Implementation: body copy directly on the page uses `.copy-surface` (feathered backing in
   `--bg-base`, `--copy-surface-strength` 55% dark / 70% light; `.copy-surface-tight` near
   hairlines); text inside a `.card-glow` card sits in `.card-copy` (70% of `--card-bg`;
   the hovered contact label is the floor at 5.40 dark / 5.34 light).
   Worst-case contrast with the pointer parked on the text must stay ≥ 4.5:1 in both
   themes; if it drops, strengthen the surface, never lower the glow alphas.
   Glow colour: **dark-theme glow is tinted** (`--glow-*` sea at .10, leaf edge at .06);
   **light-theme glow is white-based** (soft .55 → edge .20, tight .75, no leaf tint),
   because a tint over a light page darkens it and reads as a smudge, not light.
   Tokens: `--glow-tight`, `--glow-soft`, `--glow-soft-edge` in `globals.css`. The per-card
   glow follows the same rule via `--card-glow-center` / `--card-glow-mid` (dark: leaf .16 →
   sea .10; light: white .75 → .35). On white light-theme cards it is effectively invisible,
   so light-theme project cards express hover/focus as **elevation** instead (`.project-card`:
   `0 8px 28px rgba(31,125,147,.18)`, border → `--sea`, 3px lift; no lift under reduced
   motion). The rail's padding/negative margin exists so that shadow is not clipped.
2. **Scroll reveal** — content fades up 10px as it enters the viewport: opacity + translateY only
   (**no `filter: blur`**: a fast scroll showed smeared sections), 250ms, delay capped at 100ms.
   Framer Motion `whileInView` with `once: true` and `margin: "0px 0px -10% 0px"` (Motion passes it to
   IntersectionObserver as `rootMargin`; a negative bottom margin shrinks the root, so it fires slightly
   *later* than 0, not earlier). **The hero is never wrapped in `<Reveal>`**: the hidden start state is
   in the static HTML and only hydration lifts it, so anything above the fold would stay blank until the
   JS bundle ran (measured: 0 opacity indefinitely with the bundles blocked, ~1.1s with them running).
   Under `prefers-reduced-motion` `[data-reveal]` is forced visible with no transition.
3. **Hero decode** — the name scrambles into place once on load. One moment only, not repeated.
   Implementation (`DecodeText.tsx`): the final name is server-rendered (static HTML, no-JS,
   crawlers); after hydration it scrambles for ~700ms by writing the text node directly. A
   module-level flag makes it once per page load (survives re-renders and StrictMode). Same
   length and spaces every frame, so no layout shift; `aria-label` on the `<h1>` keeps the
   accessible name stable. Skipped under reduced motion.
4. **Project carousel** — pointer drag, arrow keys, prev/next buttons, snap to centre.
   Do **not** use `setPointerCapture` on the rail: it retargets the follow-up `click` to the
   rail and the cards stop opening. This bug has already been hit once.
   Implementation (`ProjectCarousel.tsx`): document-level `pointermove`/`pointerup`, a 6px
   drag-vs-click threshold, and a capture-phase `click` listener on the rail that swallows
   the click trailing a drag. Mouse/pen only; touch keeps native scroll + snap. The centred
   index is end-aware: scroll start = first card, scroll end = last card (neither can ever
   reach the centre). Arrow keys browse when the rail is focused or the section straddles
   the viewport middle, never while a dialog is open. Each card's title is a
   `<button data-open>` whose `::after` covers the card.
5. **Project modal** — backdrop blur, Esc to close, focus trap, focus returned on close.
   Company projects keep their source private and show a note saying so (a repo listed on one is a public write-up, flagged as such); personal and school ones show one button per
   entry in `links.repos`, so a project split across several repos lists them all.
   Implementation (`ProjectModal.tsx`): opened by document-level delegation on any
   `[data-open="<project id>"]` element (cards, experience tags, skill bubbles); an optional
   `data-return-focus="<id>"` names where focus goes back when the opener is transient (a
   bubble returns focus to its chip). Portalled to `<body>`;
   while open the rest of `<body>` is `inert` and `<html>` has `overflow: hidden`
   (`scrollbar-gutter: stable` prevents a layout shift).
6. **Skill bubbles** — hovering a skill floats up the projects that used it; clicking a
   bubble opens that project's modal.
   Implementation (`SkillCloud.tsx` around server-rendered chips): mouse/pen hover or focus
   shows; a click only ever opens (touch has no hover, and a toggle would close what hover just
   opened); dismissed by leaving the cloud, a press outside it, Esc or scrolling. Keyboard:
   Enter/ArrowDown moves into the bubbles, Shift+Tab from the first returns to the chip, Tab
   past the last continues to the next chip. Placement: above if it fits inside the cloud and
   below the header, else below, flipped up if below leaves the viewport; when neither side
   fits, the roomier side clamped into the viewport. Always clamped horizontally to the
   cloud. Skills with no projects render as plain, unfocusable chips.
7. **Theme toggle** — dark is the default. The choice is stored in `localStorage["theme"]`
   and applied by the inline pre-paint script in `layout.tsx` (no flash; works even if every
   JS bundle fails). `ThemeToggle` reads the live `data-theme` via `useSyncExternalStore`.
   **Switch transition (280ms ease).** `ThemeToggle` adds `.theme-switching` to `<html>` for the
   switch only (removed after 340ms; never under reduced motion). While it is present, the
   theme tokens — registered as `<color>` with `@property` in `globals.css` — transition on
   `<html>` itself, and every element's own transitions are suspended (`transition: none`), so
   backgrounds, text, borders, fills, gradients (cursor glow, hero light, tide, grid, card glow)
   and the feathered surfaces all move in lockstep from ~23 transitions on one element. Shadows
   use fixed colours and are not animated. Do **not** go back to `transition` on `*`: measured,
   ~1,000 simultaneous element transitions started late, ran out of step (name vs lead differed
   by up to 0.69 of the way) and snapped when the class was removed. A new theme token must be
   added to both the `@property` list and the `html.theme-switching` transition list.

`prefers-reduced-motion: reduce` disables the spotlight, the decode, all reveal
transitions, the bubble pop, the chip and card lifts, and smooth scrolling. Keyboard focus is
always visible.

No-JS rule: UI that only works with JavaScript (carousel buttons, dots, interaction hints,
"open details") carries the `js-only` class, hidden until the pre-paint script sets
`html[data-js]`. The rail itself stays a focusable, natively scrollable list.

## Architecture

Server Components (default — keep content crawlable):
`app/layout.tsx`, `app/page.tsx`, `AboutSection`, `ExperienceSection`, and the static markup
of the projects and skills sections.

Client Components (`"use client"`):
`Header` (scroll spy, mobile menu), `CursorSpotlight`, `Reveal`, `ProjectCarousel`,
`ProjectModal`, `SkillCloud`, `ThemeToggle`.

Pattern: Server Components pass `children` into `<Reveal>` rather than the whole section
being a client component, so the text stays in the static HTML payload.

## Data

All static content lives in `src/data/portfolio.ts`. No content strings hardcoded in
components.

```ts
export type ProjectKind = "company" | "personal" | "school";

export interface Project {
  id: string;
  title: string;
  org: string;
  kind: ProjectKind;          // "company" hides the repository links
  period: string;
  role: string;
  tagline: string;
  glyph: string;              // cover fallback: shows while loading, or if the image fails
  stats?: string[];           // ≤ 3 owner-confirmed facts, verbatim: a line on the card, a strip atop the modal. Never invent one.
  highlights: string[];       // ≤ 6, strongest four first (the modal shows 4, the rest sit in a <details>); see "Writing stats and highlights"
  tech: string[];             // authoritative, complete stack — see rules below
  // A project can own several repositories; `label` ("Frontend", "Backend") tells them
  // apart in the modal and is required past the first one.
  links?: { repos?: { label?: string; href: string }[]; live?: string };
  cover: { src: string; alt: string }; // required; one entry per project, never shared
}

export interface Skill {
  id: string; label: string; group: SkillGroup;
  matches?: string[];         // extra tech values that count as this skill
  projectIds: string[];       // derived from tech at module load, never hand-written
}
export type SkillGroup = "language" | "frontend" | "backend" | "data" | "ops";
export interface Experience { id: string; company: string; role: string; period: string; summary: string; bullets: string[]; projectIds: string[]; }
```

**Writing `stats` and `highlights`.** Impact over activity: never a commit, file, migration or PR
count (vanity metrics read as junior).
- `stats`: at most 3, owner-confirmed, kept verbatim; do not reword them.
- `highlights`: at most 6. The first bullet is problem → what I did → result, and each half may
  use only what the data supports; if it has no real problem or result, say so in Open TODOs
  rather than invent one. The first four are the strongest, because the modal shows four and most
  readers stop there. At least two bullets are short (under 15 words, plain words), so the list
  never has a single rhythm. Each project keeps one "human" bullet (something that broke, a wrong
  assumption, a trade-off), taken from real data only; the GitHub cron running 5 to 9 hours late
  in Backlinks is the model.
- Only condense, merge and reword what is already in the data: no new fact, technology or number.
- Avoid the machine-written tells: em dashes as joiners, and stock phrases repeated across
  projects (fault-tolerant, defense in depth, fail-closed, server-authoritative).
- Punctuation: ` | ` in the site title (`SITE.title`, the OG alt and `FOOTER.credit` stay in
  step), ` · ` in `org`, `:` in project titles, commas, colons and full stops inside sentences.
  The em dashes left on purpose: `HERO.lead` and the quote caption (signed-off copy), the stat
  "Public code — frontend and backend" (verbatim), code comments, and the hidden block.

The skill ↔ project relationship is declared once, in `tech`. The skill bubbles and the
modal tags both derive from it — never maintain a second mapping.

- `tech` is the authoritative, complete list per project: the prototype's list word for word,
  plus any skill label the prototype's skill mapping pointed at that project. Lists only grow;
  never delete a distinctive tag (CDN Cache, RSS, GA4, GTM, Goroutines, LLM) to fit the skills.
- Spelling is normalised to the skill labels (`React`, not `ReactJS`; `Tailwind CSS`, not
  `TailwindCSS`).
- Each skill's `projectIds` is derived from `tech` at module load, matching `label` and any
  `matches` aliases. A tech value with no matching skill is expected: it renders as a tag and
  has no bubble.
- Label mismatches are solved with `matches`, never by mutating `tech`. Example: the
  `GA4 & GTM` skill has `matches: ["GA4", "GTM"]`, and VOH keeps `GA4` and `GTM` as two tags.
- `Git / GitFlow` and `CI/CD` are practices, not stack, and are **never** added to any
  project's `tech`. Their chips have no bubble, so they are the only skills with no count. Every
  other skill must be used by at least one project: a skill with an empty `projectIds` is removed
  (ExpressJS, Redis, SQL Server, MongoDB, Cursor and Claude CLI were).

Eight projects, in this order: `voh-ai-widget`, `backlinks-duty-platform`, `analyrics`,
`multishare-landing`, `acamar-patent-api`, `space1`, `evebox`, `discovery-app`. (Analyrics moved up from sixth to third, owner-approved:
it is the one project with public repositories.) A ninth, `metrics-work-logger` (internal QC time-logger,
after Analyrics), is written but **commented out** in `portfolio.ts`, together with its Nam Viet bullet and
its id in `EXPERIENCE[nam-viet].projectIds`; un-comment all three to restore it.

**CV button.** `CV_URL` in `portfolio.ts` is the Google Drive link to the CV. It feeds the hero `CvButton` (tertiary,
dashed outline that turns solid sea on hover) and the `cv` contact card. While it is `""` both render without an
`href` and with `aria-disabled` — inert, not a dead link. With `CV_URL` set (current state) both are live links (new tab, `noopener`).

No phone number is published on the page (removed by the owner); do not add one back.

## Images

- `next.config.ts` sets `images: { unoptimized: true }`. **Trade-off:** static export has no
  image-optimisation server, so `next/image` serves files as-is — no resizing, no `srcset`,
  no WebP/AVIF conversion, and the `sizes` prop is dropped from the HTML. Every image must be
  shipped pre-sized and pre-compressed. For covers: export at 920×460 (2× the 460px card,
  2:1), WebP or well-compressed JPEG, and name the file with its real extension
  (an earlier placeholder, `test.png`, was actually a JPEG).
- Project covers: `cover` is required on every project and each project has its **own**
  entry (each a 920×460 WebP in `public/images/`). The alt
  describes what that cover shows; re-check it when a cover is replaced. Originals (larger than 920×460)
  are kept in `docs/cover-originals/`; resize with `sharp` to 920×460 WebP before shipping.
- Covers render through `CoverImage` (client: removes itself on error so the glyph fallback
  shows instead of a broken-image icon) inside a fixed `aspect-[2/1]` box with
  `object-cover`, so any screenshot size is cropped, never reflows the card. `sizes` is
  `(min-width: 535px) 460px, 86vw` (the card is `min(86vw, 460px)`). The first card is
  `loading="eager"` + `fetchPriority="high"` (Next 16 deprecated `priority`; `preload` is for
  the LCP element, which is the hero name); the rest are lazy.
- Stacking inside `.cover`: glyph < image < scanlines (`::after`, z 1) < badge (z 2). The
  cover badge is opaque `--bg-surface`: over a photo the shared 70% `.tag` backing let the
  image through (3.06:1).

## SEO

In `app/layout.tsx`: `metadataBase`, `title.template` (`%s | Truong Tan Dat`), `description`, `alternates.canonical`,
`openGraph` (`type: "profile"`, 1200×630 image), `twitter: "summary_large_image"`, and a
JSON-LD `Person` block with `sameAs` pointing at GitHub and LinkedIn.

Because the site is statically exported, the OG image must be a real file in `public/`.
`ImageResponse` will not run.

**OG image.** `public/og.png` is a screenshot of `tasks/og/og.html` taken by
`node tasks/og/render.mjs` (headless Edge/Chrome + `sharp`), which asserts 1200×630 and a
300KB ceiling. Every path given to the browser is absolute, and must stay that way: headless
Chromium resolves a relative `--screenshot` inside its own sandbox, not against the shell's
working directory, and fails with `Access is denied (0x5)` — asynchronously, so nothing is
printed and it looks like the browser silently did nothing. The image **prints the domain**, read from `SITE_URL`, so the two cannot
drift: **changing `SITE_URL` means re-running the render.** The script refuses to write
`public/og.png` while `SITE_URL` is a placeholder host (`example.com`, `localhost`, …); pass
an output path to render a preview anyway. `og.html` keeps its own copy of the dark tokens —
tide and grid, no grain, no glow — so it has to be updated by hand when a token changes.

**Icons.** `src/app/icon.svg` is the only hand-maintained icon: a `--sea` tilde on a
`--bg-base` tile, echoing the `~/truong-tan-dat` header logo. One shape, no text, no
gradient, so it survives 16px. `node tasks/favicon/render.mjs` rasterises it (via `sharp`)
into the two PNGs App Router serves beside it, and fails if the SVG's literal colours no
longer match `--bg-base` / `--sea` in `globals.css`:

- `src/app/icon.png` (96×96) — raster fallback. Safari took no SVG favicon before 26, and
  Google Search lists no SVG support and wants more than 48px.
- `src/app/apple-icon.png` (180×180) — full-bleed, no rounded corners: iOS applies its own
  squircle mask and composites transparency onto white or black.

There is deliberately **no `favicon.ico`**: the SVG, the PNG and the Apple icon cover every
current client, and App Router emits a `<link>` for each. Adding one back means a fourth
candidate competing for the same tab slot, for the sake of clients that request
`/favicon.ico` blind.

## Open TODOs

- Covers: the current images look like illustrative mockups (brand names such as "crisp" and "cinebook", invented figures, garbled filler text), not captures of the real products. Swap in real screenshots when available; the owner will supply them. The proposed Backlinks data-flow diagram cover is still an option.
- `metrics-work-logger` (hidden, see Data) has no cover file yet: before restoring it, supply a 920×460 WebP at
  `public/images/metrics-work-logger.webp`. Its `org` ("Nam Viet — internal tool") and title are also unconfirmed.
- Hero proof line 3, "Two internal platforms built solo, both in production": only one solo platform
  (Backlinks and Duty) is visible while `metrics-work-logger` is hidden. Restore that project
  (it needs a cover) or reword the line.
- Highlights: Voh, Analyrics, Multishare, Acamar, Space1, EveBox and Discovery have no real
  "human" bullet and most have a thin "problem" half in bullet 1, because the data holds none. The
  owner will supply them; do not invent. Backlinks is the only project that already has one.
- `metrics-work-logger` (hidden) still has its old 11 highlights and two vanity stats (`~60 Vitest
  files`, `118 commits`); condense it to the rules above before restoring it.
- `CV_URL` (`src/data/portfolio.ts`) is set to the Google Drive CV. Check the file stays shared as "anyone with the link".
- The GitHub and LinkedIn URLs are confirmed final; the contact cards and JSON-LD `sameAs` both
  derive from the same constants. `SITE_URL` is final (`https://dat-dev-portfolio-five.vercel.app`; `public/og.png`
  prints it, so re-run `node tasks/og/render.mjs` if it ever changes). Still marked `TODO`: the school projects' repo
  links — EveBox and Discovery each carry two placeholder entries (Frontend, Backend) whose labels
  and URLs still need confirming.

## Working conventions

- Explain the plan before large refactors; keep diffs reviewable.
- Run `npm run build` after structural changes — static export breaks loudly and late.
- Check contrast after any colour change, especially text sitting under the cursor glow.
