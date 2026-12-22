# Security

A security review of the repository as it stands today. The honest headline: **this is a static frontend with no secrets, no backend, and no user-supplied data** — so the traditional attack surface (injection, CSRF, auth bypass, secrets in transit) is largely absent by construction. That said, there are real hardening opportunities worth documenting.

---

## Attack Surface Assessment

| Vector | Status | Explanation |
|---|---|---|
| SQL Injection | **N/A** | No database, no SQL, no ORM anywhere |
| XSS (Reflected) | **Low** | No user input is ever echoed; all content is static TSX literals |
| XSS (Stored) | **Low** | Same — no comment systems, forms, or CMS |
| CSRF | **N/A** | No state-changing endpoints |
| Auth / Sessions | **N/A** | No logins, no tokens, no cookies |
| Secrets exposure | **Low** | No `.env`, no API keys committed (verified via grep) |
| Dependency supply chain | **Low** | Lockfile install is enforced in CI, and the current `npm audit` check reports no known vulnerabilities |
| External CDN trust | **Low** | Fonts, media, and brand marks are local; Cal.com loads only on the contact route |

---

## What the Code Already Does Well

1. **No secrets in the repo.** `.gitignore` covers env files (`*.local`) and node_modules/dist; `grep -r` for `sk-`, `password`, `api_key`, `process.env` finds nothing meaningful in `src/`.
2. **`rel="noopener noreferrer"`** on every external `<a target="_blank">` (Hero CTAs, Contact links, project links) — prevents tab-nabbing and referrer leakage.
3. **Content is rendered as React text nodes**, not `dangerouslySetInnerHTML` (verified: zero usages). Even if a content file were edited maliciously, React escapes HTML by default.
4. **No user input surface.** The only interactions are navigation, modal toggling, and hover — no forms, no search, no uploads.
5. **Focus trap + aria-modal** in `ProjectModal` — good keyboard/AT hygiene, though not a security control per se.

---

## Verified Claims

- `grep -rn "dangerouslySetInnerHTML" src/` → 0 hits
- `grep -rn "process.env\|import.meta.env" src/` → 0 hits
- `grep -rn "localStorage\|document.cookie" src/` → 0 hits (state is all in-memory React)
- No `fetch(`/`axios`/WebSocket anywhere → no client-server trust boundary to attack
- Browser input includes pointer, touch, viewport, and device-orientation events. On iOS,
  orientation access is requested from a cube interaction; readings stay on-device.

---

## Recommendations (ranked by value)

### 1. Dependency audit gate (implemented)
The workflow uses the committed lockfile with `npm ci` and runs `npm audit`. The current
audit reports zero known vulnerabilities. Run the production-only form periodically when
reviewing a deployment:

```bash
npm audit --omit=dev
```

### 2. Supply-chain hygiene for media and logos
`public/` media is self-hosted, and so are the brand marks: `public/brands/*.svg` (26 files) are served from the same origin, so no third party can swap a logo and no runtime request leaves the site. `src/data/brands.ts` maps technology names to those local files; brands without a published mark render a monogram chip instead of a remote fallback.

The remaining runtime third party is Cal.com (the booking widget, loaded only on `/contact` when the scheduler is in view). Fonts, media, and brand marks are served locally.

### 3. If a contact form / backend is ever added (this is where the real surface appears)
- **Validate server-side** (zod) — never trust the client.
- **Rate limit** the endpoint (e.g. Vercel Edge middleware or Upstash Redis) to prevent spam/abuse.
- **Honeypot field** + simple arithmetic challenge to cut bots.
- **Never** put SMTP keys / Supabase keys in `src/` — keep them in platform env vars, out of the bundle.
- Add `Content-Security-Policy` header once you control the host's headers.

### 4. Headers on the static host (do this now — zero code)
Once deployed to any CDN/Vercel/Netlify, set:

| Header | Value |
|---|---|
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self'; script-src 'self' https://app.cal.com; frame-src https://app.cal.com; connect-src 'self' https://app.cal.com` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Permissions-Policy` | `gyroscope=(self)` (the cube reads device orientation locally) |

> ⚠️ `'unsafe-inline'` for styles is needed because styles are injected inline by React/Framer Motion; `script-src 'self'` is safe because no CDN scripts are used.

### 5. HSTS & HTTPS
Static hosts do this by default; just confirm on the dashboard. No mixed-content: all external URLs in code already use `https://`.

### 6. Privacy notes
- No analytics scripts exist (good for privacy).
- Device orientation data is read only in memory for cube tilt; it is not sent or stored.

---

## Honest Limitations

- Dependency vulnerabilities are checked by the frontend workflow with `npm audit`;
  CodeQL and Dependabot are not configured.
- `favicon.svg`, `og.png`, and `public/brands/*.svg` are a mix of self-authored and CC0 Simple Icons assets — no third-party requests at runtime.
- If the site is later deployed to GitHub Pages, ensure the Pages origin's CSP isn't nullified — Pages applies no CSP by default, so the header recommendations above are the mitigation.

> Next: [Deployment](deployment.md) · [Back to README](../README.md)
