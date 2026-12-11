# Synistic Media — Website

Premium marketing site for Synistic Media: Facebook & Instagram enrollment
advertising for daycares and preschools. Swiss-grid design system on the
original blue/black palette (`#44B1F1` on `#050505`), TypeScript + React 19

- Vite, GSAP/Lenis motion, a lazy Three.js shader hero, per-route SEO with
  prerendered static HTML, and a hardened lead pipeline (Supabase Edge
  Function + Cloudflare Turnstile — no database access from the browser).

## Quick start

```bash
npm ci
npm run dev        # http://localhost:5173
```

The site runs with zero configuration. The contact form works in dev mode
(simulated endpoint); production needs the env below.

## Commands

| Command                       | What it does                                                         |
| ----------------------------- | -------------------------------------------------------------------- |
| `npm run dev`                 | Vite dev server                                                      |
| `npm run build`               | TypeScript + production build → `dist/`                              |
| `npm run prerender`           | Bake per-route static HTML into `dist/` (SEO/OG for non-JS crawlers) |
| `npm run preview`             | Serve `dist/` locally                                                |
| `npm test`                    | Vitest unit/component suite                                          |
| `npm run e2e`                 | Playwright stress suite (Chromium)                                   |
| `npm run lint`                | ESLint (TS)                                                          |
| `npm run lint:css`            | Stylelint (hex colors allowed only in `tokens.css`)                  |
| `npm run budget`              | Enforce bundle budgets on `dist/`                                    |
| `npm run gen-seo`             | Regenerate sitemap/robots/OG templates                               |
| `node scripts/render-og.mjs`  | Render OG PNGs from the SVG templates                                |
| `node scripts/lighthouse.mjs` | Lighthouse (mobile; `LH_FORM=desktop` for desktop)                   |

**Deploy sequence:** `npm run build:prod` (build + prerender), then publish
`dist/`. Prerendering needs a Chromium binary once in the build
environment (`npx playwright install chromium` — CI does this; Vercel/
Netlify builds either need it in the install command or should build in
CI and deploy the `dist-prerendered` artifact).

Build command per host:

- **Vercel:** `npm run build:prod` (rewrites in `vercel.json` handle the SPA fallback)
- **Netlify / Cloudflare Pages:** `npm run build:prod` (`public/_redirects` handles fallback; prerendered files win)
- **nginx:** serve `dist/` with `deploy/nginx.conf`

Security headers ship for every host: `public/_headers` (Netlify/
Cloudflare Pages), `vercel.json` (Vercel), `deploy/nginx.conf` (nginx).

## Configuration

Copy `.env.example` to `.env`. Everything is optional — features activate
as values are set:

- `VITE_SITE_URL` — canonical domain (SEO/sitemap/OG)
- `VITE_BOOKING_URL` — Calendly/Cal.com link (empty = email/phone fallback)
- `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` — lead Edge Function
- `VITE_TURNSTILE_SITE_KEY` — bot protection on the form
- `VITE_GA_MEASUREMENT_ID` / `VITE_META_PIXEL_ID` — ads/analytics tags,
  loaded only after visitor consent

Server secrets (service-role key, Turnstile secret, webhook URL) live in
Supabase Edge Function secrets — see [docs/lead-pipeline.md](docs/lead-pipeline.md).

## Editing content

All marketing copy lives in **`src/content/site.ts`** — services, process,
FAQs, testimonials, metrics, contact details, socials. Components never
hardcode copy. Items flagged `sample` in that file (and listed in
[CONTENT_TODO.md](CONTENT_TODO.md)) must be replaced with real business
information before paid traffic.

## Project structure

```
src/
  app/        router (lazy routes, scroll restoration), providers (Lenis/GSAP), error boundary
  components/ Button (polymorphic), Fields, Navbar + mobile menu, Footer, motion primitives,
              Figure mockups, Cursor/Preloader/ConsentBanner, BookingEmbed, Turnstile, Seo
  sections/   Hero, Process (pinned), FAQ, CTAStrip, ContactForm, ...
  pages/      Home, Services, HowItWorks, About, Contact, Privacy, Terms, 404
  three/      HeroField shader (lazy, desktop-only, FPS-degrading)
  content/    site.ts — single source of truth for copy
  lib/        env, validation (zod), lead client, analytics, motion store, seo helpers
  styles/     tokens.css (only file with hex colors), base, motion, components
supabase/     Edge Function `submit-lead` + RLS-lockdown migration
scripts/      gen-seo, prerender, check-budget, lighthouse, render-og
tests/        Playwright stress suite
docs/         baseline, lead pipeline, QA report
```

## Accessibility & motion

Every animation has a reduced-motion equivalent (`prefers-reduced-motion`
or the footer **Motion** toggle, persisted). The pinned process becomes a
vertical stack, the WebGL hero becomes a static poster, Lenis/cursor/
marquee stop — content and navigation are identical.

See [docs/qa-report.md](docs/qa-report.md) for measurements and the
defect-by-defect verification table, and [docs/baseline.md](docs/baseline.md)
for the pre-rebuild numbers.
