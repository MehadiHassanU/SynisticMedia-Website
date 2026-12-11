/**
 * Environment access. Every value is optional at build time so the site
 * renders with zero configuration; features degrade gracefully (booking
 * falls back to mail/phone, the form explains it is not wired up yet).
 * Values come from .env — never commit real secrets. See .env.example.
 */
const trimSlash = (v: string) => v.replace(/\/+$/, "");

export const env = {
  siteUrl(): string {
    const v = import.meta.env.VITE_SITE_URL;
    return trimSlash(v && v.length > 0 ? v : "https://synisticmedia.com");
  },
  bookingUrl(): string {
    return import.meta.env.VITE_BOOKING_URL?.trim() ?? "";
  },
  turnstileSiteKey(): string {
    return import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() ?? "";
  },
  /** Edge Function URL. Explicit override wins; else derive from Supabase URL. */
  leadEndpoint(): string | null {
    const explicit = import.meta.env.VITE_LEAD_ENDPOINT?.trim();
    if (explicit) return explicit;
    const url = import.meta.env.VITE_SUPABASE_URL?.trim();
    if (url) return `${trimSlash(url)}/functions/v1/submit-lead`;
    return null;
  },
  analyticsSrc(): string {
    return import.meta.env.VITE_ANALYTICS_SRC?.trim() ?? "";
  },
  analyticsId(): string {
    return import.meta.env.VITE_ANALYTICS_ID?.trim() ?? "";
  },
  gaId(): string {
    return import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() ?? "";
  },
  metaPixelId(): string {
    return import.meta.env.VITE_META_PIXEL_ID?.trim() ?? "";
  },
};
