# Content & launch TODO (owner)

Everything the build could not invent. In priority order — items 1–4 are
required before paid traffic; the site degrades gracefully until then.

## 1. Business details (edit `src/content/site.ts`)

- [x] **Email, phone & address** — real owner-supplied values ship in
      `contact` (`src/content/site.ts`): `inquiry.synistic@gmail.com`,
      `+880 1870-200163`, 367, Khilgaon, Dhaka, Bangladesh.
- [ ] **Booking link** — set `VITE_BOOKING_URL` (Calendly/Cal.com) in `.env`,
      or `booking.url` in `site.ts`. Until then the booking box offers
      email/phone instead.
- [ ] **Domain** — confirm the production domain; set `VITE_SITE_URL`,
      regenerate SEO artifacts (`npm run gen-seo && node scripts/render-og.mjs`),
      rebuild + prerender.
- [ ] **Founder name & photo** — `founder.name` preset to "Mehadi Hassan";
      confirm, and supply a portrait to replace the monogram figure
      (`Figure` component, `founder` kind) in `src/pages/About.tsx`.

## 2. Proof (currently labeled samples)

- [ ] **Metrics band** (`site.metrics`, `sample: true`) — replace with real,
      verifiable numbers, or remove the band.
- [ ] **Testimonials** (`site.testimonials`, `sample: true`) — replace with
      real, consented client quotes (name + center + permission).
- [ ] **Social handles** (`site.socials`) — confirm the Instagram/Facebook/
      LinkedIn URLs point at the real profiles.

## 3. Photography

- [ ] Daycare classroom / happy-kids photos (with permission) for Home and
      Services figure slots — currently crafted DOM/SVG mockups (ad phone,
      dashboard, report). Swap `Figure` internals when photos exist;
      aspect ratios are fixed (4:3, mobile-friendly alternatives in CSS).

## 4. Lead pipeline deployment (security gate)

- [ ] Deploy the `submit-lead` Edge Function + set secrets
      (`TURNSTILE_SECRET`, `ALLOWED_ORIGINS`, optional `LEAD_WEBHOOK_URL`).
- [ ] Run `supabase/migrations/20261211_lead_pipeline.sql` **after** the
      function is live (it revokes all anon access).
- [ ] Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`,
      `VITE_TURNSTILE_SITE_KEY` in the production environment.
- [ ] Submit a test lead end-to-end (row in `leads` + webhook if configured).
  Full walkthrough: [docs/lead-pipeline.md](docs/lead-pipeline.md).
  Until this is done the production form shows the email fallback —
  by design (it never pretends to submit).

## 5. Legal review

- [ ] Privacy/Terms pages are production-shaped drafts for a US-facing
      service (CCPA-style rights, 24-month retention). Have counsel confirm
      jurisdiction (the footer says "Synistic Media LTD." with Dhaka hours),
      retention, and consent wording before launch.

## 6. Optional

- [ ] Ads/measurement tags: set `VITE_GA_MEASUREMENT_ID` and/or
      `VITE_META_PIXEL_ID` when ready to run campaigns to this site
      (consent banner activates automatically; CSP already allows them).
- [ ] Firefox/WebKit Playwright projects in `playwright.config.ts`
      (Chromium is the local gate today; CI installs Chromium only).
