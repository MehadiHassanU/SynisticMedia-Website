import { site } from "../content/site";
import { breadcrumbJsonLd } from "../lib/seo";
import Seo from "../components/Seo";
import Button from "../components/Button";
import { Reveal, SplitLines } from "../components/Motion";
import Process from "../sections/Process";
import CTAStrip from "../sections/CTAStrip";
import "./HowItWorks.css";

export default function HowItWorks() {
  return (
    <>
      <Seo
        meta={site.pageMeta.process}
        jsonLd={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "How It Works", path: "/how-it-works" },
          ]),
        ]}
      />
      <section className="page-hero">
        <div className="blueprint" aria-hidden="true" />
        <div className="container" style={{ position: "relative" }}>
          <Reveal>
            <p className="eyebrow">The process</p>
            <h1>
              <SplitLines lines={["How it", "works"]} />
              <span className="sr-only">How it works</span>
            </h1>
            <p className="lead">
              Our proven process for generating consistent enrollment leads — with timelines, so
              there are no surprises.
            </p>
          </Reveal>
        </div>
      </section>

      <Process eyebrow="Four steps" title="Kickoff to first leads in about two weeks" />

      <section className="section section--ink-1" aria-label="After launch">
        <div className="container process-after">
          <Reveal className="process-after-text">
            <p className="eyebrow">After launch</p>
            <h2>Week three is where it compounds</h2>
            <p>
              The first leads are the proof of concept. From week three, weekly testing kicks in:
              creative variants, audience refinements and budget shifts toward the ads producing the
              cheapest tours — while your weekly report keeps every dollar account visible.
            </p>
            <p>
              Most centers see cost per tour fall steadily over the first two months as the account
              learns which parents convert. You will see that curve in every Monday recap.
            </p>
            <Button to="/contact" magnetic>
              Book your strategy call
            </Button>
          </Reveal>
          <Reveal as="article" className="process-after-card" delay={140}>
            <h3>Your only weekly jobs</h3>
            <ul>
              <li>Reply to new leads fast — ideally within the hour</li>
              <li>Tell us which tours became enrollments</li>
              <li>Share a photo or two of your center monthly</li>
              <li>Ten minutes on the monthly strategy call</li>
            </ul>
          </Reveal>
        </div>
      </section>

      <CTAStrip
        title="Ready to get started?"
        text="Discovery is free and takes 30 minutes. You leave with a written enrollment plan either way."
      />
    </>
  );
}
