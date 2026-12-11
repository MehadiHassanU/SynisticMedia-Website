import { env } from "./env";

type EventProps = Record<string, string | number | boolean>;

interface AnalyticsWindow extends Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
}

/** Provider-agnostic, cookie-free-by-default analytics: dataLayer push + gtag/fbq when consent was granted. */
export function track(event: string, props: EventProps = {}) {
  if (typeof window === "undefined") return;
  const w = window as AnalyticsWindow;
  const payload = { event, ...props, ts: Date.now() };
  try {
    w.dataLayer = w.dataLayer ?? [];
    w.dataLayer.push(payload);
    w.gtag?.("event", event, props);
    w.fbq?.("trackCustom", event, props);
  } catch {
    /* analytics must never break the page */
  }
  if (import.meta.env.DEV) console.debug("[analytics]", payload);
}

export function analyticsConfigured(): boolean {
  return Boolean(env.gaId() || env.metaPixelId() || env.analyticsSrc());
}

const CONSENT_KEY = "synistic-consent";

export function hasAnalyticsConsent(): "accepted" | "declined" | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "accepted" || v === "declined" ? v : null;
  } catch {
    return null;
  }
}

export function setAnalyticsConsent(v: "accepted" | "declined") {
  try {
    window.localStorage.setItem(CONSENT_KEY, v);
  } catch {
    /* ignore */
  }
  if (v === "accepted") loadAnalytics();
}

function injectScript(src: string) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  script.onerror = () => {
    /* non-fatal by design */
  };
  document.head.appendChild(script);
}

let loaded = false;
/**
 * Load GA4 / Meta Pixel / legacy analytics script — only after consent.
 * The fbq/gtag stubs live in our own bundle; only the vendor files are
 * external (covered by CSP script-src entries).
 */
export function loadAnalytics() {
  if (loaded || typeof document === "undefined") return;
  if (hasAnalyticsConsent() !== "accepted") return;
  loaded = true;
  const w = window as AnalyticsWindow;

  const gaId = env.gaId();
  if (gaId) {
    w.dataLayer = w.dataLayer ?? [];
    w.gtag = w.gtag ?? ((...args: unknown[]) => w.dataLayer?.push(args));
    w.gtag("js", new Date());
    w.gtag("config", gaId);
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
  }

  const pixelId = env.metaPixelId();
  if (pixelId) {
    w.fbq =
      w.fbq ??
      ((...args: unknown[]) => {
        const fbq = w.fbq as unknown as { queue?: unknown[][] };
        fbq.queue = fbq.queue ?? [];
        fbq.queue.push(args);
      });
    injectScript("https://connect.facebook.net/en_US/fbevents.js");
    w.fbq("init", pixelId);
    w.fbq("track", "PageView");
  }

  const src = env.analyticsSrc();
  if (src) injectScript(src);
}
