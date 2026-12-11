import { Check, X } from "lucide-react";
import { site } from "../content/site";
import { track } from "../lib/analytics";
import { breadcrumbJsonLd, organizationJsonLd } from "../lib/seo";
import Seo from "../components/Seo";
import Button from "../components/Button";
import Figure from "../components/Figure";
import { Reveal, SplitLines } from "../components/Motion";
import FAQ from "../sections/FAQ";
import CTAStrip from "../sections/CTAStrip";
import SectionHeading from "../sections/SectionHeading";
import "./Services.css";

export default function Services() {
  return (
    <>
      <Seo
        meta={site.pageMeta.services}
        jsonLd={[
          organizationJsonLd(),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
          ]),
        ]}
      />
      <section className="page-hero">
        <div className="blueprint" aria-hidden="true" />
        <div className="container" style={{ position: "relative" }}>
          <Reveal>
            <p className="eyebrow">Services</p>
            <h1>
              <SplitLines lines={["Our expert", "services"]} />
              <span className="sr-only">Our expert services</span>
            </h1>
            <p className="lead">
              Specialized marketing solutions designed for daycare growth — nothing generic, nothing
              you don't need.
            </p>
          </Reveal>
        </div>
      </section>

      <section
        className="section"
        style={{ paddingTop: "var(--space-2)" }}
        aria-label="Service details"
      >
        <div className="container">
          {site.services.map((s, i) => (
            <article key={s.id} className={`service-chapter${i % 2 === 1 ? " reverse" : ""}`}>
              <div className="service-content">
                <Reveal>
                  <span className="service-index">Service {s.index} / 03</span>
                  <h2>{s.title}</h2>
                  <p className="service-outcome">{s.outcome}</p>
                  <p>{s.body}</p>
                  <ul className="deliverables">
                    {s.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                  <Button
                    to="/contact"
                    magnetic
                    onClick={() => track("cta_click", { where: "service", service: s.id })}
                  >
                    Start with{" "}
                    {s.index === "01"
                      ? "lead generation"
                      : s.index === "02"
                        ? "setup"
                        : "reporting"}
                  </Button>
                </Reveal>
              </div>
              <Reveal delay={140} className="service-figure">
                <Figure kind={s.figure} caption={s.figureCaption} captionRight={s.index} />
              </Reveal>
            </article>
          ))}
        </div>
      </section>

      <section className="section section--ink-1" aria-label="What is included">
        <div className="container">
          <SectionHeading eyebrow="The deal" title="Included. And never." meta="No fine print" />
          <div className="compare-grid">
            <Reveal as="article" className="compare-col compare-col--yes">
              <h3>
                <Check size={22} aria-hidden="true" style={{ color: "var(--blue)" }} /> In every
                engagement
              </h3>
              <ul>
                {site.comparison.included.map((item) => (
                  <li key={item}>
                    <Check size={17} aria-hidden="true" /> <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal as="article" className="compare-col compare-col--no" delay={120}>
              <h3>
                <X size={22} aria-hidden="true" style={{ color: "var(--error)" }} /> Never, ever
              </h3>
              <ul>
                {site.comparison.never.map((item) => (
                  <li key={item}>
                    <X size={17} aria-hidden="true" /> <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <FAQ />
      <CTAStrip
        title="Ready to grow?"
        text="Schedule your free strategy call to see if we're a good fit for your center."
      />
    </>
  );
}
