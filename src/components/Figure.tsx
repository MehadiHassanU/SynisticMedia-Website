import { Reveal } from "./Motion";

export type FigureKind = "ad" | "dashboard" | "report" | "founder";

const BARS = [34, 48, 42, 58, 52, 66, 61, 78, 92];

function AdMock() {
  return (
    <div className="mock-phone" aria-hidden="true">
      <div className="mock-phone-bar" />
      <div className="mock-ad-media">
        <span>
          Now enrolling
          <br />
          2026
        </span>
      </div>
      <div className="mock-line" />
      <div className="mock-line short" />
      <div className="mock-ad-cta">Book a tour</div>
    </div>
  );
}

function DashboardMock() {
  return (
    <div className="mock-panel" aria-hidden="true">
      <div className="mock-panel-head">
        <span>Campaigns · 30 days</span>
        <span style={{ color: "var(--blue)" }}>Live</span>
      </div>
      <div className="mock-stat">
        128 <small>tours booked</small>
      </div>
      <div className="mock-bars">
        {BARS.map((h, i) => (
          <div
            key={i}
            className={`mock-bar${i === BARS.length - 1 ? " is-blue" : ""}`}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <div className="mock-row">
        <span>Cost per tour</span>
        <b>$31</b>
      </div>
      <div className="mock-row">
        <span>Enrollments</span>
        <b>42</b>
      </div>
    </div>
  );
}

function ReportMock() {
  return (
    <div className="mock-panel" aria-hidden="true">
      <div className="mock-panel-head">
        <span>Weekly report · Mon</span>
        <span style={{ color: "var(--blue)" }}>Sent</span>
      </div>
      <svg
        viewBox="0 0 320 90"
        width="100%"
        height="84"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polyline
          points="0,72 45,64 90,68 135,48 180,52 225,34 270,38 320,14"
          fill="none"
          stroke="var(--blue)"
          strokeWidth="3"
        />
        <polyline
          points="0,72 45,64 90,68 135,48 180,52 225,34 270,38 320,14 320,90 0,90"
          fill="var(--blue-16)"
          stroke="none"
        />
      </svg>
      <div className="mock-row">
        <span>New leads this week</span>
        <b>37</b>
      </div>
      <div className="mock-row">
        <span>Tours booked</span>
        <b>19</b>
      </div>
      <div className="mock-row">
        <span>Next test</span>
        <b>Video creative B</b>
      </div>
    </div>
  );
}

function FounderMock({ initials }: { initials: string }) {
  return (
    <div aria-hidden="true" style={{ textAlign: "center" }}>
      <div
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 900,
          fontSize: "clamp(4rem, 10vw, 7rem)",
          lineHeight: 1,
          color: "var(--blue)",
          letterSpacing: "-0.04em",
        }}
      >
        {initials}
      </div>
      <div className="mock-line short" style={{ margin: "16px auto 0" }} />
    </div>
  );
}

interface FigureProps {
  kind: FigureKind;
  caption?: string;
  captionRight?: string;
  initials?: string;
  className?: string;
}

/** Fixed-aspect figure slot (zero CLS). Swap mockups for real photos via `kind` later. */
export default function Figure({
  kind,
  caption,
  captionRight,
  initials = "SM",
  className,
}: FigureProps) {
  return (
    <figure className={className}>
      <Reveal variant="mask" className="figure">
        <div className="figure-inner" data-cursor="media">
          <div className="mock-scale">
            {kind === "ad" && <AdMock />}
            {kind === "dashboard" && <DashboardMock />}
            {kind === "report" && <ReportMock />}
            {kind === "founder" && <FounderMock initials={initials} />}
          </div>
        </div>
      </Reveal>
      {caption && (
        <figcaption className="figure-caption">
          <span>{caption}</span>
          {captionRight && <span>{captionRight}</span>}
        </figcaption>
      )}
    </figure>
  );
}
