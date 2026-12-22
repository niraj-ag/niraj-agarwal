# Performance

Measured from the production build (`npm run build` → `dist/`). Numbers are from a local
build on Windows; gzip figures are what a CDN actually sends.

---

## 1. Current payload

| Asset | Raw | Gzip | Loaded |
|---|---|---|---|
| `index-*.js` (hero + shared runtime) | 372.72 KB | 120.09 KB | Initial |
| `index-*.css` | 37.29 KB | 7.32 KB | Initial |
| `Work-*.js` | 23.60 KB | 6.47 KB | Near the work section |
| Other deferred sections and brand module | 10.09 KB total | 4.80 KB | Near each section |
| `ContactPage-*.js` | 4.16 KB | 1.72 KB | On `/contact` |
| `Cal.es-*.js` (embed loader) | 1.33 KB | 0.73 KB | When the scheduler is in view |
| `public/` video previews | 4.87 MB | — | Per card, on approach |
| Self-hosted fonts | 62.7 KB | — | Preloaded at page start |

**Initial JS: 372.72 KB raw / 120.09 KB gzip. Initial CSS: 37.29 KB raw / 7.32 KB gzip.**

---

## 2. What changed in the refinement pass

| Change | Effect |
|---|---|
| Re-encoded all four walkthroughs (VP9, 1280 px) | 9.15 MB → 4.87 MB (−47 %) |
| Lazy `ContactPage` route | The booking route and its Cal.com runtime left the homepage bundle |
| Two-stage `CalEmbed` (IntersectionObserver → dynamic `import()`) | The Cal.com script is not fetched unless the scheduler is approached |
| Restored Mirror Cube | Keeps cursor, device tilt, section/project offsets, spring slice turn, and the visibility-gated animation frame |
| `CursorSpotlight` writes a CSS variable instead of `setState` | Pointer movement no longer re-renders the tree |
| Brand logos self-hosted | Removed N parallel requests to a logo CDN |
| Self-hosted Space Grotesk and JetBrains Mono; system body stack | Removed Google Fonts CSS and font CDN requests |
| Scroll listeners replaced by one `IntersectionObserver` per animated element | No layout thrash while scrolling |
| Poster frame added for `RDV.webm` | No black flash before the video decodes |
| Sections below the hero load on approach | Work and the lower page do not block the first interaction |

---

## 3. Where the weight still is

### Initial application JavaScript
The current build emits a 372.72 KB initial chunk. React, React Router, and Framer Motion are
used in the hero, so route splitting does not defer those shared libraries. If the
initial transfer needs to shrink further:

- Drop `framer-motion` for CSS transitions plus an `IntersectionObserver` reveal helper —
  the reveals are uniform (fade up 24 px), so a generic `data-reveal` attribute would
  reproduce them with no library. The cube's pointer and turn motions can use CSS transforms.
- Or swap to `motion/react`'s tree-shaken entry points and import only `motion`, `AnimatePresence`.

### Video
4.87 MB of WebM is committed. It only downloads when a card approaches the viewport, and
`preload="none"` keeps it from racing the page load, but a user who scrolls the whole work
section still pulls every file.

Options, in order of effort:

1. Drop to 960 px wide for the two long walkthroughs.
2. Serve AV1 (`libaom-av1`) with the WebM as fallback — typically 30–40 % smaller at equal
   quality, better decode on modern hardware.
3. Host on a CDN with range requests so scrubbing doesn't refetch.

### Fonts
Space Grotesk Variable and JetBrains Mono Variable are self-hosted Latin WOFF2 files
(62.7 KB total), use `font-display: swap`, and are preloaded. Prose uses the system UI
stack; the homepage makes no font-CDN request.

---

## 4. Measurement notes

- **Lighthouse** — run against `npm run preview`, not the dev server; Vite's dev build is
  unminified and unbundled and will report misleading numbers.
- **The cube** — its faces are a bounded 3D scene. Screenshot the `.hero-cube-wrapper`
  so the entire object, aura, and contact shadow remain visible.
- **Scroll reveals** — content below the fold is at `opacity: 0` until it intersects. A
  naive full-page screenshot will look empty; scroll the page or emulate
  `prefers-reduced-motion: reduce` before capturing.

---

## 5. Budgets to defend

| Metric | Budget | Rationale |
|---|---|---|
| Initial JS (gzip) | ≤ 140 KB | Current 120.09 KB; leaves feature headroom |
| Initial CSS (gzip) | ≤ 10 KB | Current 7.32 KB |
| Media per project card | ≤ 2 MB | Largest walkthrough is 1.93 MB |
| Cube animation updates | While visible | Its frame loop pauses when the cube leaves the viewport |
| Lighthouse Performance (mobile, preview) | ≥ 90 | Current local run: 97 |
