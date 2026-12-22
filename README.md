# Niraj Agarwal — Portfolio

A static, client-rendered portfolio for a software engineer and product builder. Its
hero centrepiece is a graphite Mirror Cube that reacts to page position, project hover,
pointer movement, and device tilt.

Built with **React 19**, **Vite 8**, **TypeScript**, **Framer Motion**, and
**React Router 7**. Styling is hand-written CSS driven by custom properties.

![stack: React 19](https://img.shields.io/badge/React%2019-61DAFB?logo=react&logoColor=black&labelColor=white) **·** ![Vite 8](https://img.shields.io/badge/Vite%208-646CFF?logo=vite&logoColor=white&labelColor=white) **·** ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white&labelColor=white) **·** ![license](https://img.shields.io/badge/license-MIT-22c55e)

---

## Contents

- [What this is](#what-this-is)
- [Quick start](#quick-start)
- [Project structure](#project-structure)
- [Features](#features)
- [The cube](#the-cube)
- [Performance](#performance)
- [Accessibility](#accessibility)
- [Deployment](#deployment)
- [Known limitations](#known-limitations)
- [Documentation](#documentation)

---

## What this is

One person's work, presented as seven stacked sections on a single scrolling page:

| # | Section | Purpose |
|---|---|---|
| 1 | Hero | Name, positioning, and the cube |
| 2 | The Builder | Three principles behind how the work gets done |
| 3 | Built Products | Five projects in two groups, each opening a case-study modal |
| 4 | Current Chapter | What the current role actually involves |
| 5 | Tools of Choice | The stack, grouped by discipline |
| 6 | Beyond the Screen | What happens outside work |
| 7 | Let's Build | How to get in touch |

Plus a second route, `/contact`, for booking a call.

**Architecture in one line:** typed content in `src/data/` → section components that
render it → one global CSS design system in `src/index.css`.

- **Fully static.** `dist/` is HTML + hashed assets. No backend, no database, no SSR.
- **Client-rendered.** `main.tsx` mounts React under `StrictMode`.
- **Content as data.** Projects, timeline entries, and the brand list are typed objects.
  Adding a project is a data edit, not a component edit.
- **Shared cube state.** `CubeProvider` connects the hero cube to scroll position,
  project hover, click, and device-tilt events. Other section state stays local.
- **Two routes.** `/` and `/contact` via `react-router-dom`; `/contact` is a lazy chunk.

### External requests

Deliberately few, and all opt-in or cacheable:

| Request | When | Why |
|---|---|---|
| Cal.com booking widget | Only on `/contact`, near the scheduler | Booking flow |
| Fonts | Self-hosted WOFF2 files, preloaded | Space Grotesk Variable and JetBrains Mono Variable |

Brand logos (React, TypeScript, Supabase, …) are **self-hosted** SVGs in
`public/brands/` — nothing is fetched from a logo CDN at runtime. Brands without a
publicly released mark render a designed monogram chip instead of a broken image.

---

## Quick start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # tsc -b && vite build → dist/
npm run preview   # serve dist/
npm run lint      # eslint .
npm run test      # Vitest component and data checks
npm run test:e2e  # Playwright against the production preview (build first)
```

Node 20.19+ or 22.12+ (Vite 8). The build is gated on a clean type-check.

---

## Project structure

```text
niraj-portfolio/
├── index.html                # Entry HTML: title, OG/Twitter cards, font preloads
├── vite.config.ts            # React plugin
├── eslint.config.js          # Flat config
├── public/
│   ├── brands/*.svg          # 26 self-hosted brand marks
│   ├── *.webm, *.webp        # Project walkthroughs + poster frames
│   ├── og.png                # 1200×630 cube hero social card
│   ├── fonts/*.woff2         # Two self-hosted variable fonts (Latin subset)
│   ├── robots.txt, sitemap.xml
│   ├── favicon.svg
│   └── Niraj-Agarwal-Resume.pdf
├── src/
│   ├── main.tsx              # Root + MotionConfig(reducedMotion="user")
│   ├── App.tsx               # Routes, lazy contact page, hash scrolling
│   ├── index.css             # The whole design system
│   ├── components/           # Nav, Hero, MirrorCube, Builder, TechStack, modal…
│   ├── sections/             # Work (the only section with local state)
│   ├── pages/                # Home, ContactPage
│   ├── hooks/                # Route-aware document metadata
│   ├── utils/                # Shared media policy
│   ├── data/                 # portfolio, timeline, brands, links
│   ├── types/                # Shared types
├── tests/e2e/                # Production-preview Playwright smoke checks
└── docs/                     # Design, product, and engineering notes
```

---

## Features

| Feature | Detail |
|---|---|
| **Interactive cube** | Cursor and device tilt, section and project awareness, and a spring-driven top-slice turn on click |
| **Case-study modals** | Focus trap, `Esc` to close, scroll lock, focus returned to the trigger |
| **Video previews** | Muted, looped VP9 WebM, autoplay only while in view, poster frame while loading |
| **Project lightbox** | Thumbnail gallery with keyboard arrows inside a modal |
| **Keyboard-first nav** | Skip link, real links, `aria-expanded` drawer, focus trap + return |
| **Reduced motion** | One global `MotionConfig` opt-out plus a CSS fallback |
| **Honest status labels** | `Live product` vs `Internal product`, driven by typed data |

---

## The cube

The Mirror Cube uses graphite cubies in three proportioned slices. Its angle follows the
cursor and phone tilt, and each page section and hovered project adds a small orientation
change. Clicking the cube turns its top slice with a spring and returns it to place. After
30 seconds without interaction, a subtle middle-slice micro-rotation begins. On mobile,
device orientation can be enabled by tapping the cube.

---

## Performance

Production build, measured from `dist/`:

| Asset | Raw | Gzip |
|---|---|---|
| Initial JS | 372.72 KB | **120.09 KB** |
| CSS | 37.29 KB | **7.32 KB** |
| Deferred: work section | 23.60 KB | 6.47 KB |
| Lazy: contact route | 4.16 KB | 1.72 KB |
| Lazy: Cal.com loader | 1.33 KB | 0.73 KB |
| Video previews in `public/` | 4.87 MB | — |
| Self-hosted Latin fonts | 62.7 KB | — |

Notes on how it stays small:

- The booking widget and its third-party script are imported **only** when the scheduler
  scrolls into view. The widget is not in the initial bundle.
- Walkthrough videos are 1280 px VP9 files with posters; autoplay is disabled for
  reduced-motion and data-saving preferences.
- Space Grotesk and JetBrains Mono are self-hosted, preloaded variable WOFF2 files with
  `font-display: swap`; prose uses the system font stack.
- Cube animation updates run while the cube is visible; the animation frame pauses when
  it scrolls out of view.
- Below-the-fold sections load as separate chunks shortly before entering view, while
  stable anchors keep direct section links working.
- No image libraries, no UI kit, no icon package — logos are static SVGs.

The hero still carries React, React Router, and Framer Motion, while work and the other
below-the-fold sections load on approach. Contact-page code and its Cal.com loader are
separate lazy chunks.

---

## Accessibility

- Landmarks: one `<main id="main">` per route, `<header>`, `<nav aria-label>`.
- A visible-on-focus skip link jumps to content.
- All interactive elements are real links or buttons with 44 px minimum hit areas.
- The mobile drawer is a labelled `role="dialog"` with `aria-modal`, `Tab` trapping,
  `Esc` to close, and focus returned to the toggle.
- Modals: focus moves in on open, returns to the trigger on close, scroll is locked.
- `prefers-reduced-motion` is honoured in JS (`MotionConfig`) and in CSS.
- Colour pairs are checked against WCAG AA for body text; muted text is `#8A8A93` on
  `#050505` (≈ 4.9:1).

---

## Deployment

Any static host. `dist/` is the artifact.

- `npm run build` → upload `dist/`.
- With a host that supports SPA rewrites (Vercel/Netlify), rewrite unknown paths to
  `/index.html` so `/contact` resolves on a hard refresh.
- `public/robots.txt` and `public/sitemap.xml` point at the canonical domain; update both
  plus the `canonical`/`og:url` tags in `index.html` if the domain changes.
- `og.png` is a 1200×630 social preview built from the hero copy and the Mirror Cube.
  Update it when the hero treatment changes.

---

## Known limitations

1. **Tailwind is installed but barely used.** Nearly all styling is hand-written CSS in
   `src/index.css`. Tailwind is kept for utility escape hatches; the design system is the
   CSS file.
2. **Internal products cannot show real UI.** RDV AI and Xsight are internal to
   Capgemini, so their cards use a composed concept visual (an audit-report mock) instead
   of screenshots. The labels say so; nothing is presented as a production screenshot.
3. **Media is the heaviest static payload.** About 4.9 MB of walkthrough video ships in
   `public/`; previews wait until they approach the viewport and use posters for reduced
   motion and data-saving preferences.
4. **One social image for all routes.** The title and canonical URL update by route, but
   static social crawlers still receive the homepage card until prerendering is added.
5. **The CSS is intentionally consolidated.** Design tokens and shared primitives are
   documented in `docs/DESIGN.md`; component-specific rules remain in `src/index.css`.

---

## Documentation

- **[docs/DESIGN.md](docs/DESIGN.md)** — design system: type, colour, spacing, motion,
  cube construction, and the rules the interface follows.
- **[docs/PRODUCT.md](docs/PRODUCT.md)** — who the site is for, the content model, and how
  a project is added.
- **[docs/refinement-plan.md](docs/refinement-plan.md)** — the audit and plan this build
  came from, including measured baselines and acceptance criteria.

## License

The layout and component code are provided as a reference. All person and project content
(name, roles, product screenshots) belongs to Niraj Agarwal.
