# Frontend Refinement Plan

**Status:** original plan implemented; the cube interaction was reworked after user feedback
**Scope:** `niraj-portfolio` (React 19 + Vite 8 + TS + Framer Motion + hand-written CSS)
**Evidence base:** live browser review, production build + preview, unit tests, Playwright sweep at 320 / 390 / 768 / 1440, dependency audit, and source review. The metrics below are the pre-refinement baseline from the earlier audit.

## Prior audit workflow

```
router → research: none (no market/customer brief)
        → direction: redesign-existing-projects   (audit-first on an existing codebase)
        → ops:       impeccable (critique/audit)  + react-best-practices
        → engineering gate: frontend-ui-engineering (WCAG / state DoD)
        → production gate:  frontend-checklist-global
```

One direction skill only. Nothing here proposes a new visual world — this is refinement that preserves the incumbent identity (graphite/blue, mono-label editorial, Mirror Cube), per Impeccable's "refinement preserves" rule.

The completion pass used the installed computer-use skill for the live browser review,
then checked the implementation with the project build, lint, unit, and browser suites.

## Measured baseline

These are pre-refinement measurements, retained so the before/after changes are clear.

| Metric | Value | Source |
|---|---|---|
| JS bundle | 415.10 kB (131.06 kB gzip), **single chunk** | `npm run build` |
| CSS bundle | 32.44 kB (6.28 kB gzip) | `npm run build` |
| Video payload in `public/` | 9.15 MB across 4 WebM files, all 1920 px wide | filesystem |
| Webfonts | 3 families (Inter / Space Grotesk / JetBrains Mono), ~99.6 kB, third-party, render-blocking CSS | network panel |
| Requests on first load | 29 | `performance.getEntries()` |
| DOM nodes | 797 | runtime |
| Lighthouse (production build, mobile) | a11y **100**, best-practices **100**, SEO **83** | browser Lighthouse |
| SEO failure | `robots.txt` missing/invalid | Lighthouse |
| Console errors | 3 — simpleicons CDN 404s (`capgemini`, `openai`, `playwright`) | console |
| Horizontal overflow | none at 320 / 390 / 768 / 1024 | runtime |
| Page height | 10,315 px desktop · 11,073 px mobile for 5 projects | runtime |
| Screenshot before scroll | below-fold sections are **invisible** (all `whileInView` at `opacity: 0`) | full-page capture |

**Verdict:** the craft floor is already above average — the type system, cube, browser-frame cards and modal are genuinely good, and automated a11y/perf scores are clean. What is missing is *delivery discipline* (payload, touch targets, motion fallbacks), *one broken-feeling artefact* (the concept tile), and *rhythm* (every section is the same label→title→paragraph→grid stack).

## Completion record

All original numbered findings were addressed. Some were already implemented in the
working tree before the first pass and were rechecked. After the user reported a poor
experience with the cube, its shape and interaction were refined again. The cube remains
the hero centrepiece.

| Findings | Result |
|---|---|
| #1–6 | Xsight report composition, video posters, typed statuses, local brand marks, full descriptions, and current README/dead-file cleanup are present. The modal status now reads the typed field too. |
| #7–13 | Contact and Cal code are lazy, internal navigation uses router links, controls meet 44 px targets, the drawer traps focus and restores scroll/focus, reduced motion is global, pointer updates avoid React state, and hero breakpoints are repaired. |
| #14–20 | Decorative dividers are gone; the work, chapter, tools, and CTA sections keep distinct layouts; tool rows collapse at 700 px; contact is left-aligned; body prose uses the body stack; heading balance, numeric alignment, surface contrast, and route metadata are in place. |
| #21–25 | The stylesheet remains consolidated with shared tokens/primitives documented; DESIGN and PRODUCT notes are present; Vitest, Testing Library, Playwright, and CI checks are added; videos use posters and data/motion-aware playback; fonts are self-hosted and preloaded. |
| C1–8 | The cube remains a solid 26-cubie object with smoother faces, one focal blue tile, lower-key lighting, and no idle drift or React render loop. |
| C9 | The page-wide cube awareness plumbing was removed; the cube is self-contained. |
| C10–12 | The button turns the whole cube by 90 degrees and supports keyboard input; device sensors and dead modes are removed. |
| C13 | Visual review caught a coordinate mismatch that displaced the cubies. The grid now maps 0–2 positions correctly; face seams and the blue focal tile read clearly. |

The original findings below describe the pre-fix state and remain as the audit trail.
The follow-up cube interaction changes are recorded above and verified below.

## Final verification

- `npm run lint`, `npm run test`, and `npm run build` pass. Unit coverage: 4 files, 4
  tests; the current production build keeps the initial JS at 120.09 KB gzip and CSS at
  7.32 KB gzip.
- `npm run test:e2e` checks responsive widths 320 / 375 / 390 / 414 / 768 / 1024 / 1440,
  the 26 cubies and 54 exterior faces, whole-cube turns by click, Enter, and Space,
  reduced-motion behavior, direct `/#work` loading,
  project modal focus return and typed status, and contact route metadata/resume link.
- `npm audit` reports zero known vulnerabilities.
- Playwright confirms the cube is reachable and rotates as a whole, there is no horizontal
  overflow at checked widths, and reduced motion keeps it still. The cube no longer asks
  for device sensors or runs an idle animation loop.

---

## P0 — Correctness and credibility (fix first, low risk)

### 1. The Xsight card reads as a broken image
`src/components/ProjectVisual.tsx` → `BrandedTile`, `src/index.css:971-1043`, `src/data/portfolio.ts:83`
A 1032 × 496 near-black box with "CONCEPT / Xsight" bottom-left. On hover it is covered by the "View showcase" pill. Two of five projects (40%) therefore show no work.
**Fix:** give branded projects a real composed visual — an audit-report mock (WCAG score dial, issue rows, "20s" timer) built from existing tokens, in the same browser frame. Fallback: a poster still, not an empty field.

### 2. RDV AI has no poster
`src/data/portfolio.ts:51` — `preview: { type: "video", src: "/RDV.webm" }` (the other three have posters). First frame of the flagship card is black until decode.
**Fix:** add a `poster` (extract a frame from the WebM) and default every video to `poster` + `preload="none"`.

### 3. Status semantics are wrong
`ProjectShowcaseCard.tsx:127` — `statusLabel === "Live" ? green : accent`.
`data/portfolio.ts` uses **"Live"**, **"Live Product"** and **"Internal Product"**, so FreshEra Console (live) gets the "internal" blue dot.
**Fix:** replace the string comparison with a `status: "live" | "internal"` field on `Project`; render the label from it.

### 4. Three broken third-party icons, 20+ remote icon requests
`src/components/Brands.tsx:22-24` — every logo is a `cdn.simpleicons.org` request; `capgemini`, `openai`, `playwright` return 404 and silently fall back to monograms that don't match the icon weight.
**Fix:** inline the icons that are used (there is an unused `public/icons.svg` already), or drop the icon row for non-branded tooling. Removes a third-party dependency, 3 console errors and the visual mismatch in one move.

### 5. Content truncated without a way to expand it
`index.css:816-826` — card description clamped to 2 lines: "…research, personas…" on mobile.
`index.css:1159-1169` — the **modal overview** is also clamped to 4 lines.
**Fix:** no clamp on the card (or clamp + "Read more" that opens the modal), never clamp inside the modal.

### 6. Docs drifted from code
`README.md` still claims no router (one exists), a broken `/resume.pdf` (now `/Niraj-Agarwal-Resume.pdf`, present), and a "six products" mismatch (copy says five). `src/App.css`, `src/assets/`, `src/original-*.mp4` (2.9 MB) and `public/icons.svg` are dead weight.
**Fix:** one commit: delete dead files, correct the README's Known Limitations.

---

## P1 — Delivery and interaction (highest perceived-quality return)

### 7. No code splitting; the homepage pays for the booking page
`src/App.tsx:1-14` imports `ContactPage` (and through it `@calcom/embed-react`) statically into the one 415 kB chunk.
**Fix:** `React.lazy` + `Suspense` per route, `import()` inside `CalEmbed`, so the Cal.com runtime never reaches the homepage. Expected: initial JS down roughly 25-35%.

### 8. Every navigation is a full page reload
`Nav.tsx:44,50,83,99`, `Hero.tsx:88,91`, `Work.tsx:87,90`, `ContactPage.tsx:126` — raw `<a href>` despite `react-router` being installed.
**Fix:** `<Link>` / `useNavigate` for internal routes, keep `<a>` for external. This alone removes the font re-fetch, video re-fetch and re-parse on every CTA click (the primary conversion path is a CTA).

### 9. Touch targets below 44 px
| Element | Size | Source |
|---|---|---|
| Mobile menu toggle | **30 × 23** | `index.css:259-274` |
| Nav logo | 43 × 26 | `index.css:185` |
| `showcase-cta` | 39-41 px tall | `index.css:918-930` |
| `contact-link` (GitHub/LinkedIn/Email/Resume) | **24 px** tall | `index.css:2011-2030` |
| Modal close | 34 × 34 | `index.css:1090-1101` |

**Fix:** min-height 44 px + invisible padding; make the toggle a 44 × 44 box with 22 × 2 px bars (`1.5px` bars render inconsistently on 1× displays).

### 10. Mobile drawer is not a dialog
`Nav.tsx:56-64, 69-110` — no `aria-expanded`, no `aria-controls`, no `role`/label, no Escape, no focus trap, no focus return; `body.style.overflow = "unset"` instead of restoring the previous value. Two unlabelled `<nav>` landmarks.
**Fix:** `aria-expanded`, `aria-controls`, labelled drawer nav, Escape to close, trap + restore focus, restore the previous overflow value.

### 11. `prefers-reduced-motion` only covers ~10% of the motion
`index.css:1545-1563` disables a few transitions. Still animating with reduced motion requested:
- every Framer Motion reveal (`fadeUp` / `whileInView`) — no `MotionConfig reducedMotion="user"`
- `animate-float` on the cube (`index.css:2247`), `spin3D` (`2078`)
- `scroll-behavior: smooth` (`44`)
- parallax on cards (`ProjectShowcaseCard.tsx:51-74` — this one *is* guarded)

**Fix:** wrap the app in `<MotionConfig reducedMotion="user">`, gate the CSS keyframes and `scroll-behavior` on the same query.

### 12. Mousemove re-renders React at pointer frequency
`CursorSpotlight.tsx:5-13` — `setState` on every `mousemove` re-renders the component and rebuilds a gradient string; `MirrorCube.tsx:140-156` adds a second window-level `mousemove` listener that `setState`s. On top of the cube's own `requestAnimationFrame` loop.
**Fix:** write the spotlight position to a CSS variable via a `ref` inside one `requestAnimationFrame` (no React state); merge the two window listeners into one shared pointer hook. This is the cheapest real perf win on the page and removes jank during scroll+mouse.

### 13. Hero composition is unbalanced at every width
`index.css:326-430`
- 1440: the cube (170 px) floats in a ~500 px column — the right half of the hero is mostly empty.
- 769-860: two columns survive (`@media` breakpoint is 768), producing a ~330 px text column, a stacked CTA pair and a cramped cube.
- 390: the cube is ordered first (`order: -1`), so the first screen is 400 px of cube before the name, and "NIRAJ" appears twice (nav logo + h1).

**Fix:** breakpoint at `min-width: 900px` for the two-column hero; scale the cube with the column (`clamp`), not a JS resize handler; on mobile lead with name + tagline and keep the cube as a smaller supporting element; drop the duplicate hero name or the nav wordmark at < 480 px.

### 14. Every section is the same shape
`Builder`, `Work`, `Timeline`, `TechStack`, `BeyondScreen`, `Contact` all open with mono uppercase accent label → display h2 → 1-2 line description → grid, separated by `<hr class="section-divider">` ×6. The label is also the sixth use of the same "eyebrow" device, which flattens hierarchy: at a glance every section has equal weight, and `hr` dividers add six announced separators to the accessibility tree.
**Fix:** keep the label but vary weight and density per section (one full-bleed moment, one asymmetric two-column moment, one quiet text-only moment); replace `<hr>` with borders/spacing and `aria-hidden` on decorative rules.

### 15. Tools of Choice breaks down below 900 px
`index.css:1636-1718`, screenshot at 700 px: descriptions wrap to 3 lines while the icon/name stay centred (`.tool-item` is `baseline`, `.brand-logo` is `align-self: center`), names wrap ("Tailwind CSS", "Framer Motion"), the Design card has ~150 px of dead space from equal-height stretching, and name/description columns start at different x per card.
**Fix:** one card layout with `grid-template-columns: icon name 1fr` and `align-items: start`; equal columns by grid, not by stretching; move to single column at 700 px (currently 640).

### 16. Work group header collapses badly on mobile
`index.css:1508-1512` — the count pill drops alone onto its own row under the tagline, then a rule. Screenshot at 390 shows it reading as a stray badge.
**Fix:** keep the count inline with the label, or drop it on mobile.

### 17. Mixed alignment on `/contact`
`ContactPage.tsx` centres the intro (`contact-page-intro`) and left-aligns the scheduler header below it; the home is left-aligned throughout. Also: no active-page indication in the nav, so "Contact" looks identical to the other links while `Book a Call` duplicates it.
**Fix:** pick one alignment for the page; add `aria-current="page"` styling.

### 18. Monospace is doing body-text duty
`index.css` uses `--font-mono` for buttons, badges, meta rows, tool descriptions, the contact note ("A 15-minute video call — no strings…") and the footer. Combined with 7-9 px tracked uppercase labels (`0.68-0.75rem`), long-form text becomes slow to read — the opposite of the "quiet, premium" intent.
**Fix:** reserve mono for data (dates, counts, versions, URLs), use the body face for sentences; raise the smallest label sizes one step and keep them ≥ 11 px at 0.08em tracking, not 0.2em.

### 19. Typography and colour hygiene
- No `text-wrap: balance` / `pretty` anywhere → orphan words in `hero-tagline`, `section-description`, `contact-scheduler-sub`.
- No `font-variant-numeric: tabular-nums` on stat values, counts, dates.
- Three type families is defensible, but Inter is the generic default; the display face is only used at large sizes, so mid-size headings read like a template.
- Colour is disciplined (one accent, tinted surfaces), but `#050505` + `#0B0B0B` + 8% borders gives very low separation: card edges are nearly invisible at a glance and several sections read as one undifferentiated field.

**Fix:** add `text-wrap: balance` to headings and `pretty` to paragraphs; tabular numerals on stats; lift `--bg-surface` ~4% or add a 1 px inner highlight so cards read as objects; keep the accent as-is.

### 20. Missing sharing and crawl metadata
`index.html` — no `og:*`, no `twitter:*`, no canonical, no `robots.txt`, no sitemap, no `theme-color`. Lighthouse SEO 83 = the robots.txt failure. A portfolio is shared as a link; the current unfurl has no image.
**Fix:** add OG/Twitter tags with a 1200 × 630 still, `public/robots.txt`, `public/sitemap.xml`, `theme-color`.

---

## P2 — Structural and durability

### 21. `index.css` is a 2,150-line single stylesheet with no token boundary
Fully hand-written, no Tailwind usage in practice, tokens declared once at `:root`, then every component class ad-hoc. Hard to keep consistent and impossible to review as a diff.
**Fix (incremental, no rewrite):** keep the file but split into `tokens.css` / `base.css` / `sections/*.css` via Vite CSS imports, or migrate the primitives (`btn`, `section-label`, `tech-pill`, `badge`) into one documented set. Also fix `index.css:1563` where a rule ends and the next comment begins on the same line.

### 22. No design or product context document
Impeccable's `init` / `document` artefacts (`PRODUCT.md`, `DESIGN.md`) don't exist, so every future change re-derives the visual language from 2,150 lines of CSS.
**Fix:** run `document` against the current code to generate `DESIGN.md` (tokens, type scale, spacing scale, motion rules, the "concept tile" rule), then `init` for `PRODUCT.md` (who this is for, the conversion path, what counts as proof).

### 23. No tests, no CI
`npm run build` is the only gate (tsc + eslint exist, no test runner, no workflow). The cube, focus trap and gallery keyboard handling are the fragile parts.
**Fix:** Vitest + Testing Library for `ProjectModal` (focus trap, Esc, arrows), `CalEmbed` (lazy mount), and a Playwright smoke test for the 320/390/768/1440 sweep; run both in CI.

### 24. Video strategy
4 × 9.15 MB of 1920 px WebM, autoplaying at 40% visibility, all four mounted at once.
**Fix:** target ~1280 px width and CRF-based re-encode (expect 40-60% smaller); `preload="none"` + poster; add `AVIF/WebP` stills as the reduced-data fallback via `prefers-reduced-data` or `navigator.connection.saveData`.

### 25. Self-host fonts
3 families from `fonts.googleapis.com` — 2 extra connections, render-blocking CSS, 99.6 kB, no control over subsetting.
**Fix:** self-host 2 families (Space Grotesk + JetBrains Mono) and drop Inter to one weight or use `Inter Tight`/system stack for body; `font-display: swap`, preload the two critical faces.

---

---

# Part B — The Mirror Cube (the centrepiece)

`src/components/MirrorCube.tsx` (683 lines) + `src/index.css:2075-2249` + `Hero.tsx:37-120`

## What the code intends vs what a visitor gets

The README sells the cube as the site's signature: *"reacts to scroll, hover, and device tilt"*, *"re-orients to each section and to hovered projects"*. Measured reality:

| Intended | Actual |
|---|---|
| Precision graphite artefact with electric-blue key light | Reads as a **disassembled black cube with hairline seams** at rest; the blue is almost invisible |
| Re-orients per section | The cube's bounding box ends at **scrollY 656**; the Work section starts at **1647**. Every section change and project hover animates an object **~1,000 px off-screen** |
| Hover = richer | Hover is the *only* good state — and touch devices never get it |
| Mirrored / reflective | No reflection: opaque faces, `backface-visibility: hidden`, flat graphite |
| Lightweight | **246 DOM nodes** (192 faces + 54 stickers) = 31% of the page's 797 nodes, re-rendered **once per animation frame** from inline styles |

Evidence captured at rest, on hover, mid-turn and at 390 px (element screenshots of `.hero-cube-wrapper`).

## C1. The resting state reads as broken (highest visual priority)

`MirrorCube.tsx:267-298` — the "breathing twist" drives the three slabs to `±45° / ±28° / ±16°` permanently. Because each slab rotates around the cube's central Y axis, intermediate angles make the slabs **penetrate and open wedge-shaped voids** between them: at rest you can see through the right side into the cube's dark interior. The silhouette is jagged, not machined.

Ironically the cube looks best exactly when `rotTop` passes 90° mid-click — the solved moment only exists for ~200 ms.

**Fix:** resting state = solved (`rotTop/rotMiddle/rotBottom = 0`). Keep life in it with a whole-cube drift (`rotateY ±5°`, 20 s) instead of slice separation. Slices move only on interaction: hover tilt, click turn, section change.
**Acceptance:** a still screenshot at 1440 and 390 shows a closed, crisp cube with no interior voids.

## C2. If intermediate slice angles stay, close the gaps

Real cube turns are multiples of 90°. The current idle animation holds fractional angles for 12 s at a time, which no physical object can do.
**Fix:** (a) constrain turns to 0/90/180 (`Math.round(angle / 90) * 90` on rest), and (b) render a dark "channel" behind each slice boundary so any transient angle reads as a machined groove instead of a hole.

## C3. Promote the hover treatment to the default

`MirrorCube.tsx:334-345, 546-550` — hover raises `blueIntensity` 0.65→0.90 and `chamferOpacity` 0.22→0.42, and adds `contrast/brightness` filter. On touch, `isHovered` is never true, so mobile gets the dimmest possible cube.
**Fix:** ship the *current hover* values as the resting state; keep hover as a small increment (+0.1). Mobile then gets the good object.

## C4. Unify the blue

The cube uses `#6EC6FF / #4DA6FF / #1F7CFF` (`BLUE`, `MirrorCube.tsx:20-24`) while the site accent is `#5B8CFF`. As a result the centrepiece and the buttons look like two different products.
**Fix:** `--accent` as the primary, one brighter specular derived from it, drop the third tier. Define both in `:root` and read them in the component.

## C5. Scale it up

`Hero.tsx:39-50` clamps the cube to 120-170 px inside a 486 px column, wrapped in a 408 px halo — an icon inside a glow, not a hero artefact.
**Fix:** `clamp(200px, 22vw, 280px)` above 900 px wide, 150-170 px on mobile; let the halo scale proportionally and the column shrink to match.

## C6. Ground it, light it

`.cube-core-glow` + `.cube-rim-light` + `.cube-rim-light-secondary` (`index.css:2179-2239`) are three blurred radials (60/80/100 px blur) that wash out into one flat haze; `.cube-drop-shadow` exists but is invisible behind them.
**Fix:** one aura layer at ~0.4 opacity and a smaller radius; a visible contact ellipse directly under the cube (currently sits 54 px above the cube's bottom edge); one directional blue rim top-right and a very low cool fill bottom-left. That is exactly what the code comments claim and the pixels don't yet show.

## C7. Remove the moiré

`.mirror-sticker-h/v::after` use 4 px repeating gradients and `.mirror-sticker::before` a 5 px dot grid (`index.css:2119-2176`). Below ~220 px these alias into visible noise — at 142 px (mobile) the top faces look like compressed artefacts.
**Fix:** scale the pattern density with the cube size, or drop the texture under 220 px and keep only the hairline seams.

## C8. Zero React renders per frame

`MirrorCube.tsx:95-136, 161-223` keeps `time`, `smoothRotation`, `internalPulse` and `hoverIntensity` in `useState` and writes them **every frame** from `useAnimationFrame`. That is one React commit per frame over a 246-node, fully inline-styled subtree, where 192 faces rebuild `boxShadow` strings each time (three `setState` calls, batched into one render). It is the single largest main-thread consumer on the page.

Also present:
- `MirrorCube.tsx:315-328` calls `topSliceControls.start()` **during render** (a render-phase side effect, which `StrictMode` runs twice).
- `Hero.tsx:39-50` adds a non-debounced `resize` listener that re-renders all 246 nodes on every resize tick.
- `filter: contrast()/brightness()` on the root (`547-550`) re-rasterises 156 faces plus three large blurs on hover.
- `useAnimationFrame` has no `prefers-reduced-motion` or visibility gating (the IntersectionObserver gate at `104-115` only covers scrolling away).

**Fix:** hold all four values in refs / `useMotionValue`s and drive the transform via motion values or a `--cube-rot` CSS variable; one rAF writing refs only; move the slice-control call into an effect; size via CSS `clamp()`; replace the root filter with an opacity change on the rim/seam layers; freeze everything under `prefers-reduced-motion: reduce` and when `document.visibilityState !== "visible"`.
**Acceptance:** React DevTools "highlight updates" shows no commits while the cube idles.

## C9. The awareness system animates something nobody can see — decide

`CubeController.tsx` maintains `activeSection` (one IntersectionObserver over 7 sections), `hoveredProjectIndex`, hover/click state and a 60 Hz gyro listener; `SECTION_OFFSETS` and `PROJECT_OFFSETS` translate them into slice angles. Every consumer is inside the hero, so from `scrollY 656` onward this whole system drives an invisible object. It also re-renders `CubeProvider`'s entire subtree on project hover (all of `Work`).

Two honest options:

- **(A) Make it visible — recommended.** After the hero, dock a small cube (72-96 px) fixed bottom-right (or anchored in the footer) that keeps reacting to section and hovered project. The advertised feature finally exists, the identity becomes memorable, cost is ~40 nodes. Requires `aria-hidden`, `pointer-events: none`, static under reduced motion, hidden below 900 px.
- **(B) Delete the plumbing.** Remove `activeSection`, `hoveredProjectIndex`, `SECTION_OFFSETS`, `PROJECT_OFFSETS`, the section observers and the Work-card hover writes (~120 lines, one context, one global observer fewer). The cube becomes a hero-local artefact driven by pointer, gyro and click only.

This is a product decision, not a defect: **do not build (A) by default** — pick one.

## C10. It is not operable, and it asks for sensor permission on scroll

`Hero.tsx:99-106` — a `<div>` with `onMouseEnter/onClick/onTouchStart`, no `role`, no `tabIndex`, no key handler; the cube itself sets `pointerEvents: none`. Keyboard users cannot turn it. On iOS, `onTouchStart={requestGyroPermission}` fires on the first tap anywhere in a 486 × 340 area — including taps meant to scroll — and shows a system permission dialog for a decoration.

**Fix (pick one):**
- operative: `<button aria-label="Turn the cube">`, Enter/Space triggers the 90° turn, gyro permission moves to an explicit control (or is dropped on iOS);
- decorative: `aria-hidden="true"`, remove `onClick`/`onTouchStart`, keep the pointer tilt only.

Never ship a bare `div` with `onClick`.

## C11. Unreachable modes

`mode` is always `"interactive"` (`Hero.tsx:107`), so `turned`, `nearly-solved`, `solved`, the `autoPlay={false}` branch and `.animate-spin-3d` (`index.css:2078-2085`) are dead. `PROJECT_OFFSETS` has 6 entries for 5 projects. Either give `mode` a job (solved for the docked cube, turned for section changes) or delete ~60 lines.

## C12. The "mirror" claim

Nothing reflects. For a portfolio whose metaphor is "mirrored inner faces", that is a promise the object doesn't keep.
**Fix:** either add a real specular sweep (a moving linear highlight across the stickers on hover/scroll — cheap, 1 pseudo-element, no WebGL) so the object visibly catches light, or rename it in code comments and README to "the graphite block" so the story matches the object.

## Cube verification gate

1. Rest-state screenshot at 1440 / 900 / 390 / 320: closed silhouette, no interior voids, blue specular present, object larger than the type block's cap height.
2. Click → one clean 90° turn and return, no interpenetration at any frame (capture 6 frames mid-turn).
3. Idle: 0 React commits (DevTools highlight updates), no `filter` animation, aura still.
4. `prefers-reduced-motion: reduce`: static cube, no float, no drift, no click animation beyond a 150 ms opacity shift.
5. Keyboard: reachable, announced, Enter/Space turns it.
6. Mobile: no sensor permission prompt without an explicit tap on a control; no clipping of the aura at 320.
7. Node count: ≤ 260 inside the cube; the page's total node count does not grow when the docked cube (option A) is added.

---

## Suggested execution order

| Phase | Contents | Risk | Payoff |
|---|---|---|---|
| **0 — Truth** | #1 Xsight visual, #2 posters, #3 status model, #4 icons, #5 truncation, #6 dead files/docs | low | removes the "unfinished" impression |
| **1 — Delivery** | #7 route splitting, #8 `Link`, #25 fonts, #24 video weight | low-med | largest measurable speed gain |
| **2 — Interaction** | #9 touch targets, #10 drawer semantics, #11 reduced motion, #12 pointer handlers, #17 nav state | low | a11y + feel |
| **3 — Composition** | #13 hero, #14 section rhythm, #15 tools, #16 group header, #18-19 type/colour hygiene | medium | the visible "refinement" |
| **3b — Cube: object** | C1 rest state, C2 gaps, C3 default light, C4 accent, C5 scale, C6 grounding, C7 moiré | medium — visual judgement | turns the centrepiece from "broken" into "crafted" |
| **3c — Cube: system** | C8 zero-render animation, C9 awareness decision, C10 operability, C11 dead modes, C12 reflection claim | medium | performance + honesty |
| **4 — System** | #20 metadata, #21 CSS structure, #22 DESIGN/PRODUCT, #23 tests/CI | medium | protects everything above |

Phase 0 and 1 are pure wins and touch no visual identity. Phase 3 is where the design decisions are — it should be reviewed before implementation, and it is the only phase where a judgement call (not a fix) is required.

## Verification gate (must pass before calling any phase done)

1. `npm run build` clean (tsc + vite), `npm run lint` clean.
2. Responsive sweep 320 / 375 / 390 / 414 / 768 / 1024 / 1440: no horizontal scroll, no clipping, no overlap, nav + CTAs usable, touch targets ≥ 44 px.
3. `prefers-reduced-motion: reduce` emulated: no reveals, no float, no smooth scroll, no parallax.
4. Keyboard-only pass: skip-link, visible focus on every interactive element, drawer and modal traps, Esc, focus return.
5. Lighthouse on the production build: a11y 100, best-practices 100, SEO 100 (robots.txt fixed), performance measured with a budget of LCP < 2.5 s / TBT < 200 ms on mobile.
6. Console clean on `/` and `/contact` (no 404s, no React warnings).
7. Cube gate: it rests assembled, uses controlled pointer tilt, turns as a whole, supports keyboard input, and stays still for reduced-motion users.
