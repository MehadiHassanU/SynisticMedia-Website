import { useEffect, useRef } from "react";
import { site } from "../content/site";
import { loadGsap, useMotionMode } from "../lib/motion";
import { Reveal } from "../components/Motion";
import SectionHeading from "./SectionHeading";
import "./Process.css";

/**
 * Pinned process narrative (M7). Desktop/full-motion: section pins while a
 * rail draws and steps activate in sequence. Mobile and reduced-motion:
 * the same content stacks vertically — no pin, no scrubbing.
 */
export default function Process({
  compact = false,
  eyebrow = "How it works",
  title = "From first call to full classrooms",
}: {
  compact?: boolean;
  eyebrow?: string;
  title?: string;
}) {
  const { mode } = useMotionMode();
  const pinRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<SVGPathElement>(null);
  const stepRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (mode !== "full" || !pinRef.current) return;
    let cancelled = false;
    let mm: ReturnType<(typeof import("gsap"))["default"]["matchMedia"]> | undefined;
    let ctx: { revert: () => void } | undefined;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !pinRef.current) return;
      const mmLocal = gsap.matchMedia();
      mm = mmLocal;
      ctx = gsap.context(() => {
        mmLocal.add("(min-width: 1024px)", () => {
          const steps = stepRefs.current.filter(Boolean) as HTMLDivElement[];
          if (steps.length === 0) return;
          gsap.set(steps, { autoAlpha: 0, y: 44 });
          gsap.set(steps[0], { autoAlpha: 1, y: 0 });

          const rail = railRef.current;
          let railLength = 0;
          if (rail) {
            railLength = rail.getTotalLength();
            gsap.set(rail, { strokeDasharray: railLength, strokeDashoffset: railLength });
          }

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: pinRef.current,
              start: "top 18%",
              end: () => "+=" + window.innerHeight * 2.4,
              scrub: 0.6,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
          if (rail && railLength) {
            tl.to(rail, { strokeDashoffset: 0, ease: "none", duration: steps.length }, 0);
          }
          steps.forEach((el, i) => {
            if (i === 0) return;
            // Strictly sequential handoff (never overlapping): the outgoing
            // step finishes fading out before the incoming one starts, so
            // the stacked steps never render together. Each incoming step
            // then holds fully visible until the next handoff; the last
            // incoming tween ends at 3.26, well before the rail ends at 4.
            const outStart = i - 0.55;
            const outEnd = outStart + 0.35;
            tl.to(
              steps[i - 1],
              { autoAlpha: 0, y: -24, duration: 0.35, ease: "power2.in" },
              outStart,
            );
            tl.to(
              el,
              { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out" },
              outEnd + 0.01,
            );
          });
          return () => {
            ScrollTrigger.getAll().forEach((t) => {
              if (t.trigger === pinRef.current) t.kill();
            });
          };
        });
      }, pinRef);
    });
    return () => {
      cancelled = true;
      mm?.revert();
      ctx?.revert();
    };
  }, [mode]);

  return (
    <section className="section process-section" aria-label={eyebrow}>
      <div className="container">
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          meta={compact ? "4 steps · ~3 weeks" : "Week 1 → ongoing"}
        />
        <div className="process-pin" ref={pinRef}>
          <div className="process-rail" aria-hidden="true">
            <svg viewBox="0 0 20 1000" preserveAspectRatio="none" focusable="false">
              <line x1="10" y1="0" x2="10" y2="1000" stroke="var(--line)" strokeWidth="2" />
              <path
                ref={railRef}
                d="M10 0 V1000"
                fill="none"
                stroke="var(--blue)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
          <div className="process-steps">
            {site.process.map((step, i) => (
              <Reveal key={step.id} as="article" className="process-step" delay={i * 60}>
                <div
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                >
                  <div className="process-step-top">
                    <span className="process-number" aria-hidden="true">
                      {String(step.id).padStart(2, "0")}
                    </span>
                    <span className="process-timeline">{step.timeline}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  {!compact && (
                    <div className="process-cols">
                      <div>
                        <h4>You provide</h4>
                        <ul>
                          {step.youProvide.map((y) => (
                            <li key={y}>{y}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4>You receive</h4>
                        <ul>
                          <li>{step.deliverable}</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
