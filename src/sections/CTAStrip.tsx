import { ArrowRight } from "lucide-react";
import { track } from "../lib/analytics";
import Button from "../components/Button";
import { Reveal } from "../components/Motion";

export default function CTAStrip({
  title,
  text,
  label = "Book your strategy call",
}: {
  title: string;
  text?: string;
  label?: string;
}) {
  return (
    <section className="section section--blue cta-strip" aria-label="Call to action">
      <div className="container cta-grid">
        <Reveal className="cta-copy">
          <h2>{title}</h2>
          {text && (
            <p style={{ color: "var(--paper)", fontSize: "var(--fs-lead)", maxWidth: "52ch" }}>
              {text}
            </p>
          )}
        </Reveal>
        <Reveal delay={120} className="cta-actions">
          <Button
            to="/contact"
            variant="on-blue"
            className="btn-lg"
            magnetic
            onClick={() => track("cta_click", { where: "cta-strip", to: "/contact" })}
          >
            {label} <ArrowRight size={18} aria-hidden="true" />
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
