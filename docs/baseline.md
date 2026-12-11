# Baseline — pre-rebuild (2026-12-11)

Measured on `main` @ `c5214e6` before any rebuild changes (`npm ci && npm run build`, Vite 7.3.1).

| Metric | Value |
|---|---|
| Routes | 5 (`/`, `/services`, `/how-it-works`, `/about`, `/contact`) + no 404 |
| JS bundle | 248.40 kB raw / 79.07 kB gzip (single chunk, eager) |
| CSS bundle | 12.42 kB raw / 2.51 kB gzip |
| Logo PNG | 21.87 kB for a 32 px mark |
| Animation | hover transitions only (2 px lift); no scroll animation |
| TypeScript / tests / CI | none |
| SEO | single `<title>synistic-media</title>`, no meta/OG/JSON-LD/sitemap |
| Defects | D1–D20 as listed in the rebuild plan (§2) |

Lighthouse was not run on the baseline in this environment (no LHCI setup); the rebuild gates on bundle budgets + Playwright/axe instead — see `docs/qa-report.md`.
