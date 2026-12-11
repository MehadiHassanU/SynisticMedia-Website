import { useEffect, useRef } from "react";
import { env } from "../lib/env";

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
}

function loadTurnstileScript(): Promise<boolean> {
  return new Promise((resolve) => {
    const w = window as unknown as { turnstile?: TurnstileApi };
    if (w.turnstile) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

/**
 * Cloudflare Turnstile widget. Renders nothing when no site key is set
 * (local dev); the Edge Function still verifies tokens server-side in prod.
 */
export default function Turnstile({ onToken }: { onToken: (token: string | null) => void }) {
  const siteKey = env.turnstileSiteKey();
  const ref = useRef<HTMLDivElement>(null);
  const cbRef = useRef(onToken);
  useEffect(() => {
    cbRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!siteKey) {
      cbRef.current("");
      return;
    }
    let cancelled = false;
    let widgetId: string | undefined;
    loadTurnstileScript().then((ok) => {
      if (cancelled) return;
      const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (!ok || !api || !ref.current) {
        cbRef.current(null);
        return;
      }
      widgetId = api.render(ref.current, {
        sitekey: siteKey,
        theme: "dark",
        callback: (t: string) => cbRef.current(t),
        "expired-callback": () => cbRef.current(null),
        "error-callback": () => cbRef.current(null),
      });
    });
    return () => {
      cancelled = true;
      try {
        const api = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
        if (api && widgetId) api.remove(widgetId);
      } catch {
        /* widget already gone */
      }
    };
  }, [siteKey]);

  if (!siteKey) return null;
  return <div ref={ref} className="turnstile-box" />;
}
