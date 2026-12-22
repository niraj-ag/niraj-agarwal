# Design System

The interface is a dark editorial layout: near-black ground, one blue interface accent,
two self-hosted typefaces plus the system body stack, and a restrained graphite cube in
the hero. The cube geometry lives in `src/components/MirrorCube.tsx`; its materials and
lighting live in `src/index.css`.

The rules in this file are descriptive, not aspirational — they match what the code does
today.

---

## 1. Colour

All colour is declared once, in `:root`.

```css
--bg-primary:      #050505;   /* page ground */
--bg-surface:      #101216;   /* cards, panels */
--bg-surface-hover:#181B21;   /* raised surfaces, stat tiles */
--surface-sheen:   rgba(255,255,255,0.045); /* 1px inner top highlight */
--text-primary:    #F5F5F5;
--text-secondary:  #A1A1AA;
--text-muted:      #8A8A93;   /* 4.9:1 on #050505 — still AA for body text */
--accent:          #5B8CFF;
--accent-dim:      rgba(91,140,255,0.15);
--border:          rgba(255,255,255,0.08);
--border-hover:    rgba(255,255,255,0.18);
```

### Rules

- **One accent.** `#5B8CFF` is the only chromatic colour in the UI. It marks interactive
  affordance: section labels, primary buttons, focus rings, the active nav item. It is
  never used for decoration that isn't also a signal.
- **The cube stays in the same hue family.** Graphite surfaces carry most of its volume;
  one softened blue face and the site accent make its orientation readable.
- **Surfaces, not shadows.** Depth comes from a one-step lighter surface plus an inset
  1px top sheen (`inset 0 1px 0 var(--surface-sheen)`). There are no drop shadows on
  panels.
- **Green and amber are semantic only.** `#34d399` means *pass / live*, `#f5b759` means
  *finding / attention*. They appear in status dots and the audit tile and nowhere else.

### Background

`body` paints three very low-opacity blue radial gradients over `--bg-primary` (top, mid,
bottom) to suggest environmental light. They are atmosphere, not structure — nothing
depends on them, and they never exceed 0.18 alpha.

---

## 2. Typography

| Token | Family | Used for |
|---|---|---|
| `--font-display` | Space Grotesk Variable (300–700, self-hosted) | Names, section titles, card titles, metric values |
| `--font-body` | System UI stack | All prose |
| `--font-mono` | JetBrains Mono Variable (100–800, self-hosted) | Labels, chips, metadata, counts, code-ish detail |

Both WOFF2 files contain the Latin subset, use `font-display: swap`, and are preloaded
from `public/fonts/`. The body stack needs no font request.

### Scale

Display sizes are fluid and use `clamp()`:

```css
.hero-name      { font-size: clamp(4rem, 10vw, 7rem); }
.section-title  { font-size: clamp(2rem, 5vw, 3rem); }
.showcase-name  { font-size: clamp(1.5rem, 3vw, 2rem); }
```

Body text is fixed at `1.05rem / 1.8` for section descriptions and `1rem / 1.65` for card
descriptions.

### Rules

- **Mono is a label, not a voice.** JetBrains Mono is used for uppercase micro-labels,
  counts, dates, tech chips, and numeric metadata. Long prose is never mono — it was, in
  an earlier iteration, and it read as machine output rather than writing.
- **Labels are uppercase, tracked, and small.** `0.7–0.82rem`, `0.12–0.16em` tracking,
  `text-transform: uppercase`.
- **Numbers align.** Any place a number can change (`00` counters, stat values, audit
  metrics) sets `font-variant-numeric: tabular-nums`.
- **Headlines balance, paragraphs prettify.** `.section-title`, `.hero-tagline`,
  `.contact-page-title` use `text-wrap: balance`; body copy uses `text-wrap: pretty`.
  This removes one-word last lines without manual `<br>`.
- **Nothing is truncated.** Descriptions used `-webkit-line-clamp` in an earlier
  iteration; that hid content behind an ellipsis on narrow screens. Cards grow instead.

---

## 3. Spacing and layout

```css
--section-gap:   clamp(4rem, 6vw, 6.5rem);  /* vertical padding per section */
--container-max: 1100px;
--container-px:  2rem;   /* 1.5rem ≤768px, 1.25rem ≤480px */
```

- **Sections are separated by space, not rules.** Earlier versions alternated sections
  with `<hr class="section-divider">`; with generous padding the rules were redundant
  lines cutting the page into strips. They were removed. Rhythm now comes from
  `--section-gap`, which scales with the viewport so the gap never becomes a void.
- **One container.** `.container` is `max-width: 1100px` with `--container-px` gutters.
  Nothing else sets page margins.
- **Grids degrade, they don't squash.** Two-up grids (tools, beyond) collapse to one
  column at 700 px; the hero is two columns only above 900 px, because between 769 and
  900 the text column was being squeezed to ~330 px.

---

## 4. Motion

```css
--ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
```

### Rules

- **One entrance vocabulary.** Content fades up 24 px over 600 ms on `--ease-out`. There
  is no slide-left, no scale-in, no blur-in. A page with one motion language reads as
  designed; a page with five reads as assembled.
- **Scroll reveals are one-shot.** `whileInView` with `once: true`. Elements do not
  re-animate on scroll back.
- **Hover is a state, not a show.** Hover changes border colour, text colour, or a 1 px
  lift. No scaling of cards, no shadow bloom.
- **Reduced motion is a single switch.**
  - `main.tsx` wraps the app in `<MotionConfig reducedMotion="user">`, so Framer skips
    transform/opacity animation for users who ask for it.
  - CSS adds one global `@media (prefers-reduced-motion: reduce)` block that collapses
    animation and transition durations and disables smooth scrolling.
---

## 5. The cube

The Mirror Cube uses three graphite slices built from 26 cubies. The slices have 20%,
30%, and 50% proportions, with brushed-metal gradients, seam highlights, and fine
machining texture. Blue ambient and rim lighting give the object depth against the dark
page.

- Cursor movement and phone tilt steer the full cube with spring interpolation.
- The active page section and hovered project each contribute a distinct slice offset.
- Clicking the cube springs the top slice through a quarter-turn and returns it to place.
- After 30 seconds without interaction, the middle slice adds a restrained micro-rotation.
- Its animation frame runs while the cube is visible and pauses when it leaves the viewport.

---

## 6. Components

**Buttons.** `.btn` with `.btn-accent` (blue fill, near-black text) or `.btn-ghost`
(transparent, 1 px border). Minimum height 44 px. Focus is a 2 px accent outline at 3 px
offset, never removed.

**Cards.** `.showcase-card`, `.tool-group`, `.builder-card` share one recipe:
`--bg-surface`, 1 px `--border`, 12 px radius, inset top sheen, and a border-colour change
on hover. They do not lift the whole card.

**Chips and pills.** Bordered, uppercase, mono, `0.7rem`. Two families:
`.tech-pill` (a technology, with its logo) and `.showcase-tech-tag` (a category).

**Status.** `.showcase-status-dot--live` (green) and `--internal` (blue) are chosen from
`project.status`, a typed field — not by comparing a display string.

**Browser frame.** Project previews sit inside a `.browser-frame` with three dots and a
URL bar. It is the only chrome on the page and exists to say "this is a product, not a
mockup".

**Concept tiles.** Projects whose UI cannot be shown publicly use `.branded-tile`: a
gridded field with a centred, composed report panel (`.audit-tile`) that shows what the
product actually produces — coverage areas, counts, and findings. No invented scores, no
fake dashboards.

---

## 7. Anti-patterns

Things this codebase deliberately does **not** do:

- Gradient text, glow text, or any text with a `background-clip`.
- Stacked glow shadows behind panels.
- Decorative dividers between sections.
- Clamped or truncated prose in cards and modals.
- Icon fonts, logo CDNs, or hotlinked images.
- Fake metrics, invented testimonials, or screenshots of UIs that don't exist.
- A second accent hue.
- Scroll-jacking, parallax on text, or animation that delays reading.
