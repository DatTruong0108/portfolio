# Portfolio — Truong Tan Dat

A single-page portfolio for a fullstack developer in Ho Chi Minh City, written for technical
recruiters and hiring managers. One page, statically exported, no backend. The job of the page
is to make someone want to start a conversation.

The visual direction is **"Terminal × Tide"**: terminal vernacular (`// section`, `~/path`,
lowercase nav) over a deep-water gradient field, left-aligned and asymmetric rather than
centred. Dark is the default theme; a light theme ships alongside it and the choice is
remembered.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · Motion ·
Lucide · `output: "export"`

No UI kit — every component in `src/components` is written for this repo, with `lucide-react`
as the single exception, for icons only. There is no
`tailwind.config.ts`: the design tokens are CSS custom properties in `src/app/globals.css`,
exposed to Tailwind through an `@theme inline` block in the same file. One typeface throughout
(Consolas, with JetBrains Mono loaded as the cross-platform fallback).

## Getting started

Node 20.9+ (Next 16's minimum).

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-checks and writes the static site to `out/` |
| `npm run lint` | ESLint |
| `npx serve@latest out` | Previews the built export |

`npm start` (`next start`) does **not** work here: it needs a Node server, and this project is
a static export. Next itself will tell you to use `serve` instead.

Run `npm run build` after any structural change — static export fails loudly and late, long
after the dev server looked fine.

## Layout

```
src/
  app/
    layout.tsx        metadata, JSON-LD, pre-paint theme script, background layers
    page.tsx          section order
    globals.css       design tokens, @theme bridge, every component style
    icon.svg          favicon source (the ~ mark); PNGs beside it are generated
  components/
    sections/         Hero, About, Projects, Experience, Skills, Contact
    *.tsx             Header, Reveal, ProjectCarousel, ProjectModal, SkillCloud,
                      ThemeToggle, CursorSpotlight, DecodeText, CoverImage, …
  data/portfolio.ts   all site content
docs/                 the signed-off prototype, CV and source documents
tasks/                build-time tooling and planning notes (never shipped)
```

Two rules worth knowing before editing anything:

- **All copy lives in `src/data/portfolio.ts`.** No content strings in components. Projects
  declare their stack once, in `tech`; the skill bubbles and modal tags are derived from it at
  module load, so there is never a second mapping to keep in sync.
- **Sections are Server Components.** Interactivity is pushed down into small client components
  that take `children`, so the text stays in the static HTML — crawlable, and readable with
  JavaScript off. Anything that only works with JS carries the `js-only` class and stays hidden
  until the pre-paint script sets `html[data-js]`.

## The interactions

These are the reason the page is memorable, and the part most worth reading the source for:

1. **Cursor spotlight** — a soft glow follows the pointer, plus a tighter per-card glow. Body
   copy sits on its own feathered surface so the glow can never drop text below 4.5:1.
2. **Hero decode** — the name scrambles into place once per page load, then settles behind a
   terminal caret. Server-rendered first, so no-JS and crawlers see the real name.
3. **Scroll reveal** — content fades up with a short blur release as it enters the viewport.
4. **Project carousel** — pointer drag, arrow keys, prev/next, snap to centre; touch keeps
   native scrolling.
5. **Project modal** — focus trap, Esc to close, focus returned, the rest of the page `inert`.
6. **Skill bubbles** — hovering a skill floats up the projects that used it; clicking one opens
   that project.
7. **Theme toggle** — applied before first paint from `localStorage`, so there is no flash. The
   switch animates the tokens themselves on `<html>`, so every layer moves in lockstep.

All of them are disabled or reduced under `prefers-reduced-motion`, keyboard focus is always
visible, and every link and button has a 44×44px hit area.

## Generated assets

Two files are rendered from source rather than hand-drawn, both re-runnable:

```bash
node tasks/og/render.mjs        # public/og.png — 1200×630 social card
node tasks/favicon/render.mjs   # src/app/icon.png + apple-icon.png, from icon.svg
```

The OG card is a screenshot of `tasks/og/og.html` using the real tokens, and it prints the
site's domain, so **changing `SITE_URL` means re-running it** — the script refuses to write the
shipped image while the URL is still a placeholder. The icon script rasterises `icon.svg` and
fails if its colours drift from the palette in `globals.css`.

## Before it goes live

- `SITE_URL` in `src/data/portfolio.ts` is still `example.com`; set it, then re-render the OG
  image.
- The contact-card links are still `#`, and both personal-project repo links are unset.
- Project covers all point at one placeholder image.
- The Multishare stack is an assumption and needs checking against the real repo.

## Where the detail lives

[`CLAUDE.md`](CLAUDE.md) is the full specification — the colour tokens and their measured
contrast ratios, the spacing rhythm, how each interaction is implemented and the bugs already
hit while building them. Read it before changing the design system. `docs/` holds the
signed-off prototype and the source documents the content comes from.
