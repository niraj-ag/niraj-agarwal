# Architecture

How the site is assembled: the runtime, the routes, where data flows, and why the code is
shaped this way. Everything here describes the current build.

---

## 1. Runtime

A static single-page application. `dist/` contains `index.html`, hashed JS/CSS, and the
`public/` files. There is no server, no database, no API, and no server-side rendering.

```text
index.html
  └── /src/main.tsx
        └── <StrictMode>
              └── <MotionConfig reducedMotion="user">   ← one global motion opt-out
                    └── <App>
                          ├── ScrollToHash            ← applies #anchor after navigation
                          └── <Suspense>
                                └── <Routes>
                                      ├── "/"         → Home          (eager)
                                      ├── "/contact"  → ContactPage   (lazy chunk)
                                      └── "*"         → Home
```

- **`main.tsx`** mounts React and imports `index.css`. That is the only place the design
  system is loaded.
- **`App.tsx`** owns routing only. `ContactPage` is `React.lazy`, because it pulls in the
  Cal.com runtime; the fallback is a `role="status"` placeholder so the transition is
  announced.
- **`Home.tsx`** keeps the hero and navigation in the first render, then loads the six
  below-the-fold sections in separate chunks shortly before they enter view. Stable
  anchor wrappers let hash links scroll before a section chunk finishes loading.
- **`ScrollToHash`** exists because a hash link to a section is only meaningful once the
  target is mounted. It waits one frame after a route or hash change, then scrolls, using
  `"auto"` when the user prefers reduced motion.

### Routes

| Path | Component | Notes |
|---|---|---|
| `/` | `pages/Home.tsx` | Seven sections in one scroll |
| `/contact` | `pages/ContactPage.tsx` | Lazy; updates title, canonical, and Open Graph URL; own `<main id="main">` |
| `*` | `pages/Home.tsx` | Unknown paths render home rather than a 404 |

Any static host needs an SPA rewrite (`/* → /index.html`) for a hard refresh on
`/contact`.

---

## 2. Data flow

There is no global state store. `CubeProvider` shares the cube's section, project-hover,
click, and device-orientation inputs with the hero; modal and section state remains local.

```text
src/data/portfolio.ts ─┐
src/data/timeline.ts   ├──▶ section components ──▶ DOM
src/data/brands.ts     │        (props only)
src/data/links.ts      ┘

Work.tsx (useState<Project | null>)
   ├── ProjectShowcaseCard(onOpen)  → setSelected(project)
   └── ProjectModal(project, onClose)   ← AnimatePresence
            └── ProjectGallery (lightbox inside the modal)
```

**Why a small provider exists.** The cube reads active section, project hover, click, and
device tilt without adding those props to every page section. Its values are scoped to the
home page; modal state stays inside `Work.tsx`. See
[PRODUCT.md → Decisions](PRODUCT.md#8-decisions-worth-remembering).

**The one cross-component state** is `selected` in `Work.tsx`. It is local because only
`Work` and its children need it.

---

## 3. File map

```text
src/
├── main.tsx                  # Root, StrictMode, MotionConfig, CSS import
├── App.tsx                   # Router, lazy contact route, ScrollToHash
├── index.css                 # Whole design system (tokens → sections → cube)
├── components/
│   ├── Nav.tsx               # Sticky nav, section links, mobile drawer (focus trap)
│   ├── Hero.tsx              # Editorial column + responsive cube
│   ├── MirrorCube.tsx        # Solid 26-cubie scene with pointer tilt and quarter-turn
│   ├── CursorSpotlight.tsx   # Pointer light; writes a CSS var, no React state
│   ├── Builder.tsx           # Three principles
│   ├── TechStack.tsx         # Four tool groups → BrandLogo
│   ├── Brands.tsx            # BrandLogo / TechPill / CompanyBadge + monogram fallback
│   ├── Timeline.tsx          # Current chapter
│   ├── BeyondScreen.tsx      # Non-work interests
│   ├── Contact.tsx           # Closing CTA + links
│   ├── Footer.tsx
│   ├── ProjectShowcaseCard.tsx  # Browser frame + media + details + open action
│   ├── ProjectVisual.tsx        # Preview/gallery media + BrandedTile concept visual
│   ├── ProjectModal.tsx         # Case study: focus trap, Esc, scroll lock
│   ├── ProjectGallery.tsx       # Thumbnail strip + lightbox
│   ├── CalEmbed.tsx             # Two-stage lazy Cal.com embed
│   └── DeferredSection.tsx      # Near-viewport section loading + stable anchor
├── sections/
│   └── Work.tsx              # Groups + modal orchestration
├── pages/
│   ├── Home.tsx              # Section composition
│   └── ContactPage.tsx       # Booking route
├── data/                     # portfolio, timeline, brands, links
└── types/index.ts            # Project, ProjectStatus, Timeline, Brand…
```

---

## 4. The cube

`MirrorCube` renders 26 cubies in top, middle, and bottom slices inside one `preserve-3d`
scene. A visible-only animation frame steers the overall angle from cursor or device tilt,
adds section and project-hover offsets, and pulses the internal shading. Click input
spring-turns the top slice; after 30 seconds idle, the middle slice gets a two-degree
micro-rotation.

---

## 5. Media pipeline

Project walkthroughs are VP9 WebM, 1280 px wide, CRF 34, no audio:

```bash
ffmpeg -i source.webm -vf "scale=1280:-2:flags=lanczos" \
  -c:v libvpx-vp9 -crf 34 -b:v 0 -row-mt 1 -cpu-used 4 -an out.webm
```

Poster frames are single WebP stills pulled from the encoded file. Videos are
`muted`, `loop`, `playsInline`, and only started while their card is in view; the poster
holds the frame until then. `RDV.webm` had no poster and was pulled at 2 s.

Logo SVGs in `public/brands/` are Simple Icons (CC0), self-hosted. `src/data/brands.ts`
maps a technology name to `{ slug, color }`, and `slug: null` means "no released mark" →
the monogram chip. Four slugs (`openai`, `playwright`, `capgemini`,
`visualstudiocode`) are not published by Simple Icons; those render the chip rather than a
404.

---

## 6. Build pipeline

```text
npm run build
  → tsc -b            # project references; type errors fail the build
  → vite build        # Rollup: React plugin, lazy route and near-viewport section chunks
  → dist/
```

| Gate | Tool | Fails the build? |
|---|---|---|
| Type check | `tsc -b` | Yes |
| Lint | `eslint .` (`npm run lint`) | No — run separately |
| Tests | — | None exist |

Tailwind 4 is installed and wired through PostCSS, but almost nothing uses it: the design
system is `src/index.css`. It stays for utility escape hatches.

---

## 7. Decisions

1. **Content is data, not JSX.** Adding a project is an edit to `src/data/portfolio.ts`.
   Work section and total project counts derive from the data automatically.
2. **One design-system file.** A 2,000-line `index.css` was chosen over CSS-in-JS or
   component-scoped files because the whole surface is one visual language and tokens
   need to be shared across sections. The cost is that unrelated rules live in one file;
   the mitigation is the section banner comments.
3. **Keep state close to its consumers.** The home-scoped CubeProvider owns the cube's
   cross-section awareness; modal and section state stay local. See §2.
4. **Interactions should stay legible.** The cube responds to cursor, phone tilt, section,
   and project hover; the click action turns its top slice with a spring.
5. **Lazy-load the expensive third party.** The Cal.com runtime loads only when the
   scheduler is near the viewport, so the homepage never pays for it.
6. **Self-host media, fonts, and logos.** No logo CDN or font origin. Cal.com is the only
   third-party runtime integration, and it loads on `/contact` only when approached.
7. **Honesty over spectacle.** Internal products get composed concept visuals and an
   explicit *Internal Product* label instead of a fabricated screenshot.

---

## 8. Known debt

| Item | Impact | Direction |
|---|---|---|
| `index.css` is one file | Hard to navigate at ~2,000 lines | Split by section only if it grows; tokens and section order are already stable |
| Initial app chunk (~363 KB raw) | React, Router, and Motion are needed by the hero | Profile before replacing animation or routing dependencies |
| Video payload (~4.9 MB) | Visitors who watch every card download every preview | Consider a media CDN or smaller alternate encodes if usage warrants it |
| One static social image | All routes share the homepage OG image for static crawlers | Add per-route prerendering if route-specific sharing becomes important |
