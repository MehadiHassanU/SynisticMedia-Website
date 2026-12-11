import { site } from "../content/site";
import { Accordion, Reveal } from "../components/Motion";
import Button from "../components/Button";
import SectionHeading from "./SectionHeading";
import "./FAQ.css";

export default function FAQ({
  eyebrow = "Questions",
  title = "Asked by daycare owners",
  showHeading = true,
}: {
  eyebrow?: string;
  title?: string;
  showHeading?: boolean;
}) {
  return (
    <section className="section" aria-label="Frequently asked questions">
      <div className="container">
        {showHeading && (
          <div className="faq-grid">
            <div className="faq-side">
              <Reveal>
                <p className="eyebrow">{eyebrow}</p>
                <h2 style={{ marginBottom: "var(--space-6)" }}>{title}</h2>
                <p className="lead" style={{ marginBottom: "var(--space-6)" }}>
                  Straight answers on timelines, budgets and ownership — anything else, ask us live.
                </p>
                <Button to="/contact" variant="ghost">
                  Ask on your call
                </Button>
              </Reveal>
            </div>
            <Reveal delay={120} className="faq-main">
              <Accordion items={site.faqs.map((f, i) => ({ id: i, q: f.q, answer: f.answer }))} />
            </Reveal>
          </div>
        )}
        {!showHeading && <SectionHeading eyebrow={eyebrow} title={title} />}
      </div>
    </section>
  );
}
