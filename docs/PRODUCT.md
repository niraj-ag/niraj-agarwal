# Product Notes

What this site is for, who reads it, and how the content is organised. This is the
document to read before changing copy, adding a project, or deciding whether a section
earns its place.

---

## 1. Purpose

A portfolio has one job: convince a specific reader, in under a minute, that this person
can be trusted with a build.

That means the site is **evidence-first**, not narrative-first. The order is deliberate:

1. **Positioning** — name, discipline, one sentence.
2. **Method** — three principles, so the reader knows *how* the work happens.
3. **Proof** — five products, each with a real interface or a real output.
4. **Context** — the current role, because it explains the kinds of problems on offer.
5. **Capability** — the stack, grouped by discipline rather than dumped as a logo wall.
6. **Human** — what happens outside work, in three short cards.
7. **Ask** — one action: book 15 minutes.

Nothing else is on the page. There is no blog, no testimonials section, no "services"
grid, no contact form with eight fields.

---

## 2. Audience

Two readers, in order of value:

**The hiring manager or founder who has 40 seconds.**
They scroll. They need: does this person build whole products or only components? The
hero answers the first question; the work section answers the second at a glance because
every card shows a product UI, a status, and a stack.

**The engineer or designer doing diligence.**
They open a modal, read the technical highlights, and click through to the live product.
They will notice a fake screenshot or an inflated metric immediately, which is why the
site labels internal products as internal and shows concept visuals for them.

A third reader — a peer who arrives from a link — is served by the same evidence, just
skimmed.

### What the site deliberately does not claim

- It does not claim to be a design agency or a consultancy.
- It does not claim client logos it cannot show.
- It does not invent performance numbers, testimonials, or download counts.

---

## 3. Information architecture

```text
/                     Home (single scrolling page)
├── #hero             Name, positioning, cube, two CTAs
├── #builder          Three principles
├── #work             Two groups, five projects, case-study modal
├── #chapter          Current role and what it involves
├── #tools            Stack, grouped Build / Design / Ship / Operate
├── #beyond           Three non-work interests
└── #contact          Book a call, GitHub, LinkedIn, email, résumé

/contact              Dedicated booking page (lazy chunk)
                      → intro, direct links, Cal.com scheduler
*                     Falls back to Home
```

### Navigation rules

- **Section links are real routes.** They are `/#work`, not `#work`, so they resolve from
  `/contact` too. On the home route the click is intercepted and scrolls in place, which
  avoids a remount; the URL hash is updated with `history.replaceState`.
- **Every anchor has `scroll-margin-top: 5rem`** so the sticky header does not cover the
  heading it jumped to.
- **Four section links, not seven.** Builder, Work, Chapter, Toolkit — the three that
  are read rather than acted on (Beyond, Contact) are reached by scrolling or the CTA.
- **One primary action, repeated.** "Book a Call" is the nav CTA, the hero primary, the
  work-closing primary, and the contact primary. Everything else is secondary.

---

## 4. Content model

All content is typed data in `src/data/`. Components render it; they do not contain it.

### Projects — `src/data/portfolio.ts`

Projects are grouped into ordered **work sections**, each with a label, a tagline, and a
count badge:

```ts
workSections: [
  { id: "enterprise-ai",        label: "Enterprise AI",       count: 2, items: [...] },
  { id: "commercial-products",  label: "Commercial Products", count: 3, items: [...] },
]
```

Each `Project` carries:

| Field | Purpose |
|---|---|
| `id`, `name`, `client`, `year`, `role` | Identity shown in the card and modal |
| `category`, `badge` | Grouping and the category chip |
| `status`, `statusLabel` | `"live"` or `"internal"` — drives the status dot **and** the disclosed label |
| `description` | One or two lines, shown in full (never clamped) |
| `overview`, `highlights`, `features`, `techStack`, `metrics` | Modal content |
| `preview`, `gallery` | Video or image media, with poster frames |
| `link`, `links` | Live product URLs, when public |

`status` is a typed union (`ProjectStatus`), and the card chooses its dot colour from it.
An earlier version compared the *display string* (`"Live"`) to pick a colour, which broke
silently when a label was reworded. Labels and semantics are now separate fields.

### The two project kinds

**Live products** — FreshEra Studio, FreshEra Console, Ivy Hotel. Real screenshots and
walkthrough video, a live URL, a "Visit" action.

**Internal products** — RDV AI, Xsight. Built inside a client's design practice, so the UI
cannot be published. These use a **concept tile**: a composed visual of what the product
produces (for Xsight, an audit report with coverage areas and finding counts) plus the
architecture and feature list in the modal. Nothing is dressed up as a screenshot, and the
status chip says *Internal Product*.

### Brand logos — `src/data/brands.ts`

A map from technology name to `{ slug, color }`. `slug` points at a **local** file in
`public/brands/`; `slug: null` renders a monogram chip. There is no logo CDN call, so
there are no broken images and no third-party requests. See
[DESIGN.md → Anti-patterns](DESIGN.md#7-anti-patterns).

### Résumé and links — `src/data/links.ts`

One `RESUME_PATH` constant, used by both the contact section and the contact page, so a
renamed PDF cannot leave one dead link behind.

---

## 5. Adding a project

1. Add an object to the right `workSections[].items` array in `src/data/portfolio.ts`.
2. Set `status` (`"live"` or `"internal"`) and a matching `statusLabel`.
3. If it is live, drop the media in `public/` and reference it from `preview` and
   `gallery`, with a `poster`. Encode video to VP9 at 1280 px wide
   (`ffmpeg -i in.webm -vf scale=1280:-2 -c:v libvpx-vp9 -crf 34 -b:v 0 -an out.webm`).
4. If it is internal, add no media — the concept tile renders automatically, and only the
   modal's overview, highlights, and features describe the work.
5. The section counts and total project count are derived from the project data; no
   separate count or summary copy needs updating.

---

## 6. The contact path

There are exactly two ways to start a conversation, and both are one click:

- **Book a Call** → `/contact`, which lazy-loads the Cal.com scheduler. The widget script
  is only fetched when the scheduler scrolls into view; until then a skeleton holds the
  space so the page does not jump.
- **Email** → `mailto:` in `#contact`.

`Resume`, `GitHub`, and `LinkedIn` are secondary links in the same block. There is no
contact form: a form would need a backend, spam handling, and a delivery guarantee, for a
worse conversion rate than a calendar.

---

## 7. Measuring success

The only meaningful signal is **a booked call**. Everything else is a proxy:

| Signal | Where to look | What it means |
|---|---|---|
| Booked calls | Cal.com dashboard | The page worked |
| Scheduler reach | `/contact` views | The CTA is being followed |
| Project modality | Modal opens | The work section is being read, not skimmed |
| Bounce at hero | Any analytics | Positioning isn't landing for this audience |

There is no analytics script in the build. Adding one means adding a third-party origin
and a consent decision — see the known limitations in the [README](../README.md).

---

## 8. Decisions worth remembering

- **No analytics by default.** Privacy, and the site is small enough to judge by booked
  calls.
- **No contact form.** A calendar converts better and needs no backend.
- **Internal work is labelled, not hidden.** Showing it is credibility; labelling it is
  honesty.
- **Concepts use composed visuals, not fake screenshots.** A mock of a UI that does not
  exist is a liability in an interview.
- **The cube is a responsive hero artefact.** It follows cursor and phone tilt, changes
  subtly with sections and project hover, and spring-turns its top slice when clicked.
