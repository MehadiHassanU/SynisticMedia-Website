import { site } from "../content/site";
import { breadcrumbJsonLd } from "../lib/seo";
import Seo from "../components/Seo";
import Figure from "../components/Figure";
import { Reveal, SplitLines } from "../components/Motion";
import CTAStrip from "../sections/CTAStrip";
import "./About.css";

export default function About() {
  const f = site.founder;
  return (
    <>
      <Seo
        meta={site.pageMeta.about}
        jsonLd={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <section className="page-hero">
        <div className="blueprint" aria-hidden="true" />
        <div className="container" style={{ position: "relative" }}>
          <Reveal>
            <p className="eyebrow">About</p>
            <h1>
              <SplitLines lines={["About", "Synistic"]} />
              <span className="sr-only">About Synistic Media</span>
            </h1>
            <p className="lead">Dedicated to helping childcare businesses thrive.</p>
          </Reveal>
        </div>
      </section>

      <section className="section" aria-label="Meet the founder">
        <div className="container about-split">
          <Reveal className="about-text">
            <h2>Founder-led &amp; results driven</h2>
            <p className="about-role">
              {f.name} — {f.role}
            </p>
            {f.body.map((para) => (
              <p key={para.slice(0, 24)}>{para}</p>
            ))}
            <blockquote className="about-quote">“{f.quote}”</blockquote>
            <ul className="principle-list">
              {f.principles.map((p) => (
                <li key={p}>
                  <span className="principle-dot" aria-hidden="true" /> {p}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={150} className="about-figure">
            <Figure
              kind="founder"
              initials={f.initials}
              caption={`${f.name} — ${f.role}`}
              captionRight="Founder-led"
            />
          </Reveal>
        </div>
      </section>

      <CTAStrip
        title="Let's discuss your center's goals."
        text="One call, a written plan, zero pressure if we are not the right fit."
        label="Contact us"
      />
    </>
  );
}
