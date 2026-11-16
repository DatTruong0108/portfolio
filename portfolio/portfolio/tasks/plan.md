# Visual refinement plan

Refinement, not redesign. Fixed and non-negotiable: colour tokens, the single monospace
typeface, all content, section order, and the six signature interactions. Every text contrast
ratio stays ≥ 4.5:1 in both themes (re-measured after each session), static export keeps
passing, and the no-JS page stays readable. Project cover imagery is handled separately and
the card layout is not redesigned.

## Starting point (what the live page showed)

- **Flat rhythm.** Four of six sections had identical 128px / 128px padding and an identical
  heading row (`h2` + hairline). Nothing marked Projects as the centrepiece or Contact as the
  close.
- **Weak hero.** One left column at roughly equal weight; the right ~40% of a 1440px screen
  empty; the lead orphaned "pixel."; the quote was a full-width bordered, blurred box heavier
  than the name; two equal outline CTAs.
- **Flat material.** Cards, quote, contact grid and modal shared one look (1px border on
  `surface`) with no layering at rest; light theme only gained depth on hover.
- **Small touch targets.** Theme, menu and prev/next buttons were 36–40px.

## Session 1 — A, B and item 23 (done)

### A. Rhythm and vertical pace
1. ✅ Section spacing scale `--spacing-section-{sm,md,lg,xl}` (fluid `clamp()`; 96 / 128 /
   160 / 192px at desktop) replaces the uniform 128px.
2. ✅ About `sm` top / `md` bottom — attached to the hero.
3. ✅ Projects on a full-bleed `.projects-plate` band (translucent `surface`, hairlines top and
   bottom), `lg` / `lg` — the centrepiece.
4. ✅ Experience `md` / `sm` (128 / 96); Skills `sm` / `md` (96 / 128).
5. ✅ Contact `xl` above (192) — the closing pause.

### B. Hero (same content, same order)
6. ✅ `lg`+: intro and CTAs left, quote right, bottom-aligned with the intro; DOM order stays
   intro → quote → CTAs. The quote never out-weighs the name (18px vs 112px).
7. ✅ Quote is a `.pull-quote`: leaf rule, no box, no blur, on `.copy-surface`.
8. ✅ `text-wrap: balance` on the lead and headings; the lead has ` ` before its dash.
9. ✅ Name tracking `-0.025em` below `md`, `-0.04em` from `md`. Measured pixel gaps: at
   41.6px Consolas keeps only 1px at `-0.04em`; ≥ 4px everywhere at 112px in both faces.
10. ✅ Primary CTA filled (`bg-leaf-text`), secondary outline.
11. ✅ Static hero-only light (`.hero::before`, `--hero-light`).
12. ✅ Terminal caret after the name, shown once the decode settles; static under reduced
    motion; blinks without JS.

### 23. Touch targets (moved into session 1)
✅ Every visible link and button has ≥ 44×44px hit area at 375 and 1440: icon buttons
`h-11 w-11`; smaller visuals use `.touch-target` (invisible `::after`).

### Follow-ups after session 1 review (done)
- `tasks/plan.md` rewritten (this file).
- Name holds one line at 375px in both faces (lower end of the name `clamp()` reduced).
- Project covers via `next/image` (per-project `cover` field, fixed aspect ratio, glyph
  fallback); `images.unoptimized: true` for static export.
- Contact closing copy widened to a comfortable measure at 1024px and up.

## Session 2 — C and D (done)

### C. Depth and material (no new glass)
13. ✅ Dark surfaces: 1px inner top highlight and a soft deep shadow at rest — layered material
    rather than outlined boxes.
14. ✅ Light surfaces: a small resting shadow; hover deepens from there.
15. ✅ One consistent material on cards, contact grid, chips, bubbles and the modal sheet.
    The pull-quote was left out on purpose: since item 7 it has no box to give material to.
16. ✅ Grain on the page background only — **implemented last**, behind a **single token** that
    can be set to zero to compare with and without. It is a fourth background layer (after
    the tide gradient, the grid and the cursor glow) and is judged in isolation.

### D. Micro-detail
17. ✅ Section labels: index `01`–`05` (derived from nav order, not new copy) before each `h2`;
    the hairline ends in a small node.
18. ✅ Left rail index becomes a vertical track with a marker that slides to the current
    section; only the current label shows, the others show their number.
19. ✅ Carousel dots gain a `02 / 06` counter; **dots become clickable** (approved). Each dot
    needs a ≥ 44px hit area (rule from item 23).
20. ✅ Experience timeline: the current role ("Present") gets a filled node with a soft halo;
    past roles get hollow rings.
21. ✅ **Header border appears only after scrolling** (approved); transparent at the top.
22. ✅ Group labels (`// languages`): slight letter-spacing, consistent size, lowercase.
24. ✅ Footer: consistent hairline and spacing.

Added during session 2: small muted labels on the page (section index, group labels, footer)
got `.copy-surface-tight` after glow + grain took them to 4.31–4.49:1.

### After session 2
- Re-run the regression suites: mobile nav, carousel + modal, skills/decode/theme, A/B checks.
- Re-measure contrast in both themes, with new rows for any new surface; grain measured
  separately with the token on and off.
- Screenshots at 375 / 768 / 1024 / 1440 in both themes; confirm static export and no-JS.
