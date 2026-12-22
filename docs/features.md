# Features

A feature-by-feature walkthrough of the Niraj portfolio site, with the implementation files, behavior, and screenshots. Everything is inferred from the source code.

- [Feature Matrix](#feature-matrix)
- [1. Hero and the Cube](#1-hero-and-the-cube)
- [2. Section-Aware Scroll Indicators](#2-section-aware-scroll-indicators)
- [3. The Builder Principles](#3-the-builder-principles)
- [4. Selected Work with Project Cards](#4-selected-work-with-project-cards)
- [5. Video Walkthroughs on Scroll](#5-video-walkthroughs-on-scroll)
- [6. Project Modal with Focus Trap](#6-project-modal-with-focus-trap)
- [7. Lightbox Gallery](#7-lightbox-gallery)
- [8. Tools of Choice (Tech Stack)](#8-tools-of-choice-tech-stack)
- [9. Current Chapter Timeline](#9-current-chapter-timeline)
- [10. Beyond The Screen](#10-beyond-the-screen)

---

## Feature Matrix

| # | Feature | Files | Interactive | Notes |
|---|---|---|---|---|
| 1 | Hero + cube | `Hero.tsx`, `MirrorCube.tsx`, `CubeController.tsx` | Yes (cursor, click, phone tilt) | Three-slice Mirror Cube responds to sections and project hover |
| 2 | Section navigation | `Nav.tsx`, `App.tsx` | Yes (scroll, drawer, keyboard) | Real routes to `/#section`; focus-trapped drawer |
| 3 | The Builder | `Builder.tsx` | No | 3 principles, stagger reveal |
| 4 | Project cards | `Work.tsx`, `ProjectShowcaseCard.tsx` | Yes (hover, click) | 5 projects in 2 groups |
| 5 | Video previews | `ProjectShowcaseCard.tsx`, `ProjectVisual.tsx` | Yes (auto play/pause) | WebM, plays at 40% visibility |
| 6 | Project modal | `ProjectModal.tsx` | Yes (Escape, click-out, focus trap) | Full project details |
| 7 | Lightbox gallery | `ProjectGallery.tsx` | Yes (arrows, Esc) | WebP screenshots per project |
| 8 | Tools of Choice | `TechStack.tsx`, `Brands.tsx` | No | Self-hosted brand SVGs in `public/brands`, monogram fallback |
| 9 | Current Chapter | `Timeline.tsx` | No | Career timeline data |
| 10 | Beyond The Screen | `BeyondScreen.tsx` | No | Passions + impact |

---

## 1. Hero and the Cube

**Files:** `src/components/Hero.tsx`, `src/components/MirrorCube.tsx`

The hero combines the name and positioning statement with the graphite Mirror Cube. Its
26 cubies form three proportioned slices. Cursor and device orientation steer the overall
angle; scroll section and project-card hover state add small slice offsets. Clicking the
cube turns the top slice with a spring and returns it to place. A subtle middle-slice
micro-rotation starts after 30 seconds without interaction. The animation frame is gated
by viewport visibility.

Below-the-fold sections load as separate chunks shortly before entering view; their
anchor elements remain available for direct hash navigation while they load.

---

## 2. Navigation and section links

**Files:** `src/components/Nav.tsx`, `src/App.tsx`

A sticky header with the wordmark, four section links, a Contact route link, and a
primary "Book a Call" action.

- Section links are **real routes** (`/#work`), so they resolve from `/contact` too. On
  the home route the click is intercepted: it scrolls in place and updates the hash with
  `history.replaceState`, avoiding a page remount.
- `ScrollToHash` in `App.tsx` applies a hash after a route change (one frame later, so the
  target exists).
- The active route is marked with `nav-link--active` via `NavLink`.
- A skip link is the first focusable element on the page.
- The mobile drawer is a labelled `role="dialog"` with `aria-modal`, `aria-expanded` on the
  toggle, focus moved in on open, `Tab` trapping, `Esc` to close, body scroll locked, and
  focus returned to the toggle.

The header does not highlight "the section you are in" — the page has four short sections
and a sticky indicator that changes while you scroll adds noise without adding an
affordance. The cube stays in the hero and reflects the active section and hovered work.

---

## 3. The Builder Principles

**Files:** `src/components/Builder.tsx`

A content section titled "The Builder" with three principles: Product Thinking, Engineering
Rigor, Relentless Execution. Cards fade and stagger in via Framer Motion; no interaction
beyond the reveal.

---

## 4. Selected Work with Project Cards

**Files:** `src/sections/Work.tsx`, `src/components/ProjectShowcaseCard.tsx`

The portfolio: **5 projects** in two groups:

| Group | Projects | Status |
|---|---|---|
| Enterprise AI | RDV AI (requirement → full UX deliverable suite), Xsight (accessibility & usability auditing) | Internal product |
| Commercial | FreshEra Studio Website, FreshEra Console, Ivy Hotel Website | Live |

Each card shows:

- Project name, client, year, role, description, tech pills, and a status chip
  (`Live` / `Internal Product`) chosen from the typed `status` field.
- A **visual** — a browser-framed video preview for live products, or a concept tile for
  internal ones.
- **Hover:** border and preview-veil change only. Cards do not scale; the cube has its
  own scroll, pointer, and project-hover responses.
- Click opens the full case-study modal.

**Data:** all from `src/data/portfolio.ts`.

**Media:** the walkthroughs and stills live in `public/` and are listed in the project data.

---

## 5. Video Walkthroughs on Scroll

**Files:** `src/components/ProjectShowcaseCard.tsx`, `src/components/ProjectVisual.tsx`

Muted, looped, `playsInline` `.webm` videos with poster frames. An `IntersectionObserver`
starts playback when the card approaches the viewport and pauses it when it leaves; the
poster holds the first frame until then, so there is no black flash. Video is the primary
preview for live products; stills in `public/*.webp` serve as thumbnails in the modal
gallery.

**Screenshots:** freshera-studio.webm, freshera-console.webm, ivy-hotel.webm.

---

## 6. Project Modal with Focus Trap

**Files:** `src/components/ProjectModal.tsx`

Opened from a showcase card. Features:

- **Focus trap** — Tab cycles within the modal; focus returns to the trigger on close.
- Close via **Escape** or click-outside; locks body scroll while open.
- Content: description, company, tags, links (website/GitHub when present), and the project gallery.
- Rendered through `AnimatePresence` with fade/scale.

---

## 7. Lightbox Gallery

**Files:** `src/components/ProjectGallery.tsx`

Each project has a thumbnail strip (from the `gallery` field in `portfolio.ts`). Clicking a thumbnail opens a **lightbox** with previous/next arrows, Escape-to-close, and keyboard support. All images are WebP from `public/`.

**Screenshots:** freshera-studio-1..3.webp, freshera-console-1..2.webp, ivy-hotel-1..2.webp.

---

## 8. Tools of Choice (Tech Stack)

**Files:** `src/components/TechStack.tsx`, `src/components/Brands.tsx`

"Tools of Choice" — four cards (Build, Design, Ship, Operate), each a list of tools with a
logo, a name, and a one-line description. Logos are **self-hosted SVGs** from
`public/brands/`, resolved through `src/data/brands.ts` (`{ slug, color }`).

A brand whose mark is not published (`openai`, `playwright`, `capgemini`,
`visualstudiocode`) sets `slug: null` and renders a designed monogram chip — a bordered
accent tile with the initial — so there is never a broken image and never a fabricated
logo. `TechPill` and `CompanyBadge` expose the same resolution as presentational helpers.

---

## 9. Current Chapter Timeline

**Files:** `src/components/Timeline.tsx`, `src/data/timeline.ts`

A vertical timeline of career chapters (company, role, dates, highlights) driven by `timeline.ts`. Static; reveals on scroll.

---

## 10. Beyond The Screen

**Files:** `src/components/BeyondScreen.tsx`

A closing personal section ("Beyond The Screen") — what Niraj does outside software: product thinking, design, impact. Framer Motion reveal. Static content.

---

> Next: [API](api.md) · [Back to README](../README.md)
