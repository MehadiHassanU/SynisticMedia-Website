import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { site } from "../content/site";
import { formatClock } from "../lib/format";
import { useMotionMode } from "../lib/motion";
import { Marquee } from "./Motion";

const socialIcons: Record<string, typeof Instagram> = {
  Instagram,
  Facebook,
  LinkedIn: Linkedin,
};

export default function Footer() {
  const { mode, toggle } = useMotionMode();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <footer className="footer">
      <Marquee label="Synistic Media">
        <span className="footer-word" aria-hidden="true">
          Synistic <span className="is-blue">Media</span>
        </span>
      </Marquee>

      <div className="container footer-grid">
        <div className="footer-col">
          <h3>{site.name}</h3>
          <p>{site.footer.blurb}</p>
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
            {site.socials.map((s) => {
              const Icon = socialIcons[s.label] ?? Instagram;
              return (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${site.name} on ${s.label}`}
                  style={{
                    display: "inline-flex",
                    width: 42,
                    height: 42,
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid var(--line-strong)",
                    color: "var(--paper)",
                  }}
                >
                  <Icon size={18} aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        <nav className="footer-col" aria-label="Footer">
          <h4>Navigation</h4>
          {site.nav.map((n) => (
            <Link key={n.to} to={n.to} className="footer-link">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="footer-col">
          <h4>Contact</h4>
          <a className="footer-link" href={`mailto:${site.contact.email}`}>
            <Mail
              size={15}
              aria-hidden="true"
              style={{ display: "inline", marginRight: 8, verticalAlign: "-2px" }}
            />
            {site.contact.email}
          </a>
          <a className="footer-link" href={`tel:${site.contact.phoneHref}`}>
            <Phone
              size={15}
              aria-hidden="true"
              style={{ display: "inline", marginRight: 8, verticalAlign: "-2px" }}
            />
            {site.contact.phoneDisplay}
          </a>
          <span className="footer-link">
            <MapPin
              size={15}
              aria-hidden="true"
              style={{ display: "inline", marginRight: 8, verticalAlign: "-2px" }}
            />
            {site.contact.addressDisplay}
          </span>
          <p style={{ marginTop: "0.75rem" }}>{site.contact.hours}</p>
          <p style={{ marginTop: "0.5rem" }}>
            <Link to="/privacy" className="footer-link" style={{ display: "inline" }}>
              Privacy
            </Link>
            {" · "}
            <Link to="/terms" className="footer-link" style={{ display: "inline" }}>
              Terms
            </Link>
          </p>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>
          © {now.getFullYear()} {site.footer.legal}
        </span>
        <span className="footer-clock">
          <span className="sr-only">
            Local time {formatClock(now, site.contact.timezone)} Dhaka time
          </span>
          <span className="pulse-dot" aria-hidden="true" />
          <span className="mono" aria-hidden="true">
            {formatClock(now, site.contact.timezone)} GMT+6
          </span>
        </span>
        <button
          type="button"
          className="motion-toggle"
          aria-pressed={mode === "reduced"}
          onClick={toggle}
        >
          Motion: {mode === "reduced" ? "Reduced" : "Full"}
        </button>
      </div>
    </footer>
  );
}
