import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { site } from "../content/site";
import { track } from "../lib/analytics";
import { loadGsap, useMotionMode } from "../lib/motion";
import { SplitLines, Reveal } from "../components/Motion";
import Button from "../components/Button";

const HeroField = lazy(() => import("../three/HeroField"));

function Poster() {
  return <div className="hero-poster" aria-hidden="true" />;
}

/** Kinetic hero (M2 + M3): masked lines, shader field, parallax drift. */
export default function Hero() {
  const { mode } = useMotionMode();
  const textRef = useRef<HTMLDivElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  // WebGL hero is desktop-only (plan §6 perf guards): phones get the poster.
  const [wide, setWide] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e: MediaQueryListEvent) => setWide(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Mount WebGL on idle so shader compile never blocks load/LCP work.
  const [showField, setShowField] = useState(false);
  useEffect(() => {
    if (!wide || mode !== "full") return;
    let cancelled = false;
    const ric = (
      window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      }
    ).requestIdleCallback;
    const show = () => {
      if (!cancelled) setShowField(true);
    };
    let handle = 0;
    if (ric) {
      handle = ric(show, { timeout: 2500 });
      return () => {
        cancelled = true;
        (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(handle);
      };
    }
    const t = window.setTimeout(show, 900);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [wide, mode]);

  useEffect(() => {
    if (mode !== "full" || !textRef.current) return;
    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    loadGsap().then(({ gsap }) => {
      if (cancelled || !textRef.current) return;
      ctx = gsap.context(() => {
        gsap.to(textRef.current, {
          yPercent: -12,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: textRef.current,
            start: "top 70%",
            end: "bottom top",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
        if (canvasWrapRef.current) {
          gsap.to(canvasWrapRef.current, {
            yPercent: 12,
            ease: "none",
            scrollTrigger: {
              trigger: canvasWrapRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });
        }
      });
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [mode]);

  return (
    <section className="hero-section">
      <div className="hero-field-wrap" ref={canvasWrapRef} aria-hidden="true">
        {mode === "full" && wide && showField ? (
          <Suspense fallback={<Poster />}>
            <HeroField />
          </Suspense>
        ) : (
          <Poster />
        )}
      </div>
      <div className="blueprint" aria-hidden="true" />
      <div className="container hero-content">
        <div className="hero-main" ref={textRef}>
          <Reveal>
            <p className="eyebrow">{site.hero.eyebrow}</p>
          </Reveal>
          <h1>
            <SplitLines lines={site.hero.lines} accentWord={site.hero.accentWord} />
            <span className="sr-only">{site.hero.lines.join(" ")}</span>
          </h1>
          <div className="hero-sub-row">
            <Reveal delay={150} className="hero-subtitle-wrap">
              <p className="lead hero-subtitle">{site.hero.subtitle}</p>
            </Reveal>
            <Reveal delay={250} className="hero-side-note">
              <p className="mono hero-index" aria-hidden="true">
                FB · IG
                <br />
                ENROLLMENT
                <br />
                ONLY
              </p>
            </Reveal>
          </div>
          <Reveal delay={350}>
            <div className="hero-cta-group">
              <Button
                to="/contact"
                magnetic
                className="btn-lg"
                onClick={() => track("cta_click", { where: "hero", to: "/contact" })}
              >
                {site.hero.primaryCta} <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button to="/how-it-works" variant="secondary" className="btn-lg">
                {site.hero.secondaryCta}
              </Button>
            </div>
            <p className="mono hero-note">{site.hero.note}</p>
          </Reveal>
        </div>
      </div>
      <div className="container hero-foot" aria-hidden="true">
        <span className="mono hero-scroll-label">{site.hero.scrollCue}</span>
        <span className="scroll-cue-line" />
        <span className="mono hero-foot-index">01 — Synistic Media</span>
      </div>
    </section>
  );
}
