import { Link } from "react-router-dom";
import { ArrowUpRight, BarChart3, ShieldCheck, Users } from "lucide-react";
import { site } from "../content/site";
import { breadcrumbJsonLd, faqJsonLd, organizationJsonLd } from "../lib/seo";
import Seo from "../components/Seo";
import { Counter, Marquee, Reveal } from "../components/Motion";
import Hero from "../sections/Hero";
import Process from "../sections/Process";
import FAQ from "../sections/FAQ";
import CTAStrip from "../sections/CTAStrip";
import SectionHeading from "../sections/SectionHeading";
import "./Home.css";

const valueIcons = { users: Users, chart: BarChart3, shield: ShieldCheck } as const;

export default function Home() {
  return (
    <>
      <Seo
        meta={site.pageMeta.home}
        jsonLd={[
          organizationJsonLd(),
          faqJsonLd(),
          breadcrumbJsonLd([{ name: "Home", path: "/" }]),
        ]}
      />
      <Hero />

      {/* Ladder + value props */}
      <section className="section" aria-label="Why Synistic">
        <div className="container">
          <Reveal>
            <p className="eyebrow">{site.ladder.eyebrow}</p>
            <h2 className="ladder-statement">{site.ladder.heading}</h2>
            <p className="lead">{site.ladder.body}</p>
          </Reveal>
          <div className="value-grid">
            {site.valueProps.map((v, i) => {
              const Icon = valueIcons[v.icon];
              return (
                <Reveal key={v.title} as="article" className="value-card" delay={i * 110}>
                  <div className="icon-wrapper">
                    <Icon size={44} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h3>{v.title}</h3>
                  <p>{v.body}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="section section--ink-1" aria-label="Results">
        <div className="container">
          <SectionHeading
            eyebrow="Results"
            title="Numbers a director can verify"
            meta="Updated weekly"
          />
          <Reveal>
            <div className="metrics-grid">
              {site.metrics.map((m) => (
                <div key={m.label} className="metric">
                  <span className="metric-value">
                    <Counter
                      value={m.value}
                      prefix={m.prefix}
                      suffix={m.suffix}
                      decimals={"decimals" in m ? (m.decimals ?? 0) : 0}
                    />
                  </span>
                  <span className="metric-label">{m.label}</span>
                </div>
              ))}
            </div>
            <p className="metrics-note">{site.metricsNote}</p>
          </Reveal>
        </div>
      </section>

      <Process compact />

      {/* Services preview */}
      <section className="section section--ink-1" aria-label="Services preview">
        <div className="container">
          <SectionHeading
            eyebrow="Services"
            title="Three services. One goal."
            meta="Details → /services"
          />
          <div>
            {site.services.map((s, i) => (
              <Reveal key={s.id} delay={i * 90}>
                <Link
                  to="/services"
                  className="service-preview-row"
                  aria-label={`${s.title} — see services`}
                >
                  <span className="service-preview-index">{s.index}</span>
                  <span>
                    <h3>{s.title}</h3>
                    <p>{s.outcome}</p>
                  </span>
                  <ArrowUpRight size={30} className="service-preview-arrow" aria-hidden="true" />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section" aria-label="Testimonials" style={{ overflow: "hidden" }}>
        <div className="container">
          <SectionHeading eyebrow="Kind words" title="Owners, in their own words" />
        </div>
        <Reveal>
          <Marquee label="Client testimonials">
            {site.testimonials.map((t) => (
              <blockquote key={t.attribution} className="testimonial-card">
                <p className="testimonial-quote">“{t.quote}”</p>
                <div className="testimonial-meta">
                  <cite className="testimonial-who" style={{ fontStyle: "normal" }}>
                    {t.attribution}
                  </cite>
                  <span className="testimonial-metric">{t.metric}</span>
                </div>
              </blockquote>
            ))}
          </Marquee>
          <p className="container metrics-note" style={{ marginTop: "var(--space-5)" }}>
            {site.testimonialsNote}
          </p>
        </Reveal>
      </section>

      <FAQ />
      <CTAStrip
        title="Ready to fill your classrooms?"
        text="Book a free 30-minute strategy call. We review your current setup and show you exactly what enrollment could look like."
      />
    </>
  );
}
