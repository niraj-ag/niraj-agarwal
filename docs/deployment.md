# Deployment

The repository contains a Vercel SPA rewrite (`vercel.json`) and a GitHub Actions
frontend-check workflow. No production deployment credentials or deploy job are stored in
the repo; the host and production promotion remain platform-managed.

This document therefore covers the static-build reality of the app plus concrete, copy-paste instructions for the most common targets.

---

## What the Repo Actually Defines

| Concern | What exists |
|---|---|
| Build command | `npm run build` → `tsc -b && vite build` |
| Output | `dist/` — static site (HTML + hashed JS/CSS + everything in `public/`) |
| Preview | `npm run preview` |
| Environment variables | **None.** No `.env`, no `process.env` usage anywhere. Zero backend, zero keys. |
| CI | `.github/workflows/frontend.yml` runs lint, Vitest, build, and Playwright smoke checks |
| Container | None |

`base` is default (`/`) in `vite.config.ts`, so the app deploys at domain root.

---

## Prerequisites

- Node.js ≥ 20 (Vite 8 / TS 6 era tooling)
- npm ≥ 10

Verify:

```bash
node -v
npm -v
```

---

## Build & Preview (local production simulation)

```bash
npm install          # install locked deps
npm run build        # type-check (tsc -b) then bundle (vite build)
npm run preview      # serve ./dist locally, usually at http://localhost:4173
```

`tsc -b` runs before Vite bundles the site, so TypeScript errors fail the build. Run
`npm run test` for the Vitest checks and `npm run test:e2e` after a build for the
Playwright production-preview checks.

---

## Deploy to Static Host (manual)

Because `dist/` is a folder of static files, any static host works:

### Vercel (most likely — matches site links)

```bash
npm i -g vercel
vercel login
vercel          # first run prompts for project + framework preset (Vite)
vercel --prod   # promote
```

Framework preset: **Vite** → build `npm run build`, output `dist`. No env vars needed.

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`

### GitHub Pages (note: needs extra flag)

Vite defaults to root-relative paths. For a `username.github.io/repo/` sub-path you must add `base: "/<repo>/"` to `vite.config.ts` or assets 404. Not configured in the repo.

---

## CI/CD

`.github/workflows/frontend.yml` runs on pushes and pull requests. It executes:

1. `npm ci`
2. `npm audit`
3. `npm run lint`
4. `npm run test`
5. `npm run build`
6. Install Chromium and run `npm run test:e2e`

---

## Environment Variables

There are **none**. Because the app is fully static, `import.meta.env` is unpopulated and no keys are expected. If you later add a contact backend or analytics, keep secrets server-side (see [Security](security.md)).

---

## Rollback Strategy

Since each deploy is a static snapshot pinned to a git commit:

1. **Vercel:** Promote a previous deployment from the dashboard (Deployments → ⋯ → Promote to Production). Instant.
2. **Any CDN/host:** re-deploy the previous `dist/` or `git revert` + rebuild.

Keep `dist/` out of git (it's already git-ignored) — never hand-edit deployed artifacts.

## Monitoring & Logging

- **None configured.** Static hosting = no server logs to tail. Options: Vercel Analytics / Speed Insights (toast-toggle, zero-code), or a `<img>`-based analytics (Plausible/Umami) in `index.html`.
- Readiness check: `curl -I https://your-domain/` → expect `200` with cached assets in `dist/`.

---

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `dist/` is a folder of original files | `vite build` output — deploy `dist/` itself |
| Blank page on GitHub Pages | root-relative `base`; set `base: './'` |
| Fonts look wrong | Confirm the self-hosted WOFF2 files exist in `public/fonts/`; the body stack falls back to system UI |
| Older browser, white page | Build targets modern browsers (`es2023`); use Vite build target `es2017` if needed |
| `vercel` doesn't pick the right framework | Explicitly choose Vue—React preset + set build/output to `dist` |

> Next: [Contributing](contributing.md) · [Back to README](../README.md)
