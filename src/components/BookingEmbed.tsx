import { useEffect, useState } from "react";
import { CalendarClock, Mail, Phone } from "lucide-react";
import { site } from "../content/site";
import { track } from "../lib/analytics";
import { env } from "../lib/env";
import Button from "./Button";
import { Reveal } from "./Motion";

/**
 * Click-to-load booking calendar (M6 conversion). The third-party iframe
 * only loads after an explicit click, so it can never hurt LCP or set
 * cookies early. Completion is measured via vendor postMessage events —
 * clicks are tracked separately as booking_cta_click, never as bookings.
 */
export default function BookingEmbed({ url }: { url?: string }) {
  const bookingUrl = url ?? (env.bookingUrl() || site.booking.url);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!loaded) return;
    const onMessage = (e: MessageEvent) => {
      let host = "";
      try {
        host = new URL(e.origin).hostname;
      } catch {
        return;
      }
      const data = e.data as { event?: string; type?: string } | null;
      if (!data || typeof data !== "object") return;
      if (host.endsWith("calendly.com") && data.event === "calendly.event_scheduled") {
        track("booking_completed", { provider: "calendly" });
      } else if (
        (host.endsWith("cal.com") || host.endsWith("calendly.com")) &&
        typeof data.type === "string" &&
        data.type.startsWith("cal:") &&
        data.type.includes("booking")
      ) {
        track("booking_completed", { provider: "cal.com" });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [loaded]);

  if (!bookingUrl) {
    return (
      <Reveal className="booking-box">
        <h3 style={{ fontSize: "1.6rem", marginBottom: "var(--space-4)" }}>{site.booking.label}</h3>
        <p style={{ color: "var(--muted-strong)", marginBottom: "var(--space-6)" }}>
          {site.booking.note}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)" }}>
          <Button href={`mailto:${site.contact.email}?subject=Strategy%20call%20request`} magnetic>
            <Mail size={17} aria-hidden="true" /> Email us
          </Button>
          <Button href={`tel:${site.contact.phoneHref}`} variant="secondary">
            <Phone size={17} aria-hidden="true" /> {site.contact.phoneDisplay}
          </Button>
        </div>
      </Reveal>
    );
  }

  if (!loaded) {
    return (
      <Reveal className="booking-box">
        <h3 style={{ fontSize: "1.6rem", marginBottom: "var(--space-4)" }}>{site.booking.label}</h3>
        <p style={{ color: "var(--muted-strong)", marginBottom: "var(--space-6)" }}>
          {site.booking.note}
        </p>
        <Button
          magnetic
          onClick={() => {
            track("booking_cta_click", {
              provider: bookingUrl.includes("calendly") ? "calendly" : "cal.com",
            });
            setLoaded(true);
            track("booking_load");
          }}
        >
          <CalendarClock size={18} aria-hidden="true" /> Load booking calendar
        </Button>
        <p className="field-hint" style={{ marginTop: "var(--space-4)" }}>
          The calendar loads from a third party only after you click.
        </p>
      </Reveal>
    );
  }

  return (
    <div className="booking-box">
      <iframe
        src={bookingUrl}
        title={`Book a strategy call with ${site.name}`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
