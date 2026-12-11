import { useEffect, useRef, useState } from "react";
import { analyticsConfigured, hasAnalyticsConsent, setAnalyticsConsent } from "../lib/analytics";
import { loadGsap, useMotionMode } from "../lib/motion";
import Button from "./Button";
import Logo from "./Logo";

export function Grain() {
  return <div className="grain" aria-hidden="true" />;
}

/** Custom cursor (M4): dot + lerped ring, pointer:fine + full motion only. */
export function Cursor() {
  const { mode } = useMotionMode();
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [finePointer] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches,
  );
  const enabled = mode === "full" && finePointer;
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!enabled) return;
    const target = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      const t = e.target as HTMLElement | null;
      const media = t?.closest?.("[data-cursor='media']");
      const link = t?.closest?.("a, button, [role='button']");
      const state = media ? "media" : link ? "link" : "default";
      if (ringRef.current) {
        ringRef.current.dataset.state = state;
        setLabel(media ? "VIEW" : "");
      }
      if (dotRef.current) dotRef.current.style.opacity = "1";
      if (ringRef.current) ringRef.current.style.opacity = "1";
    };
    const loop = () => {
      ring.x += (target.x - ring.x) * 0.18;
      ring.y += (target.y - ring.y) * 0.18;
      if (dotRef.current)
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) translate(-50%, -50%)`;
      if (ringRef.current)
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" style={{ opacity: 0 }} />
      <div
        ref={ringRef}
        className="cursor-ring"
        data-state="default"
        aria-hidden="true"
        style={{ opacity: 0 }}
      >
        {label && <span className="cursor-label">{label}</span>}
      </div>
    </>
  );
}

/** Scroll progress bar (M6), driven by ScrollTrigger progress only. */
export function ScrollProgress() {
  const { mode } = useMotionMode();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mode === "reduced" || !ref.current) return;
    const el = ref.current;
    let cancelled = false;
    let trigger: { kill: () => void } | undefined;
    let gsapRef: { killTweensOf: (t: HTMLElement) => void } | undefined;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      gsapRef = gsap;
      trigger = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          el.style.transform = `scaleX(${self.progress})`;
        },
      });
    });
    return () => {
      cancelled = true;
      trigger?.kill();
      gsapRef?.killTweensOf(el);
    };
  }, [mode]);
  return <div ref={ref} className="scroll-progress" aria-hidden="true" />;
}

const PRELOADER_KEY = "synistic-preloader-seen";

/** Skipped on mobile / data-saver / slow networks so it can never hurt LCP. */
function preloaderSkipped(): boolean {
  if (typeof window === "undefined") return true;
  try {
    if (window.sessionStorage.getItem(PRELOADER_KEY)) return true;
  } catch {
    /* storage unavailable — treat as first visit */
  }
  if (window.matchMedia?.("(max-width: 767px)").matches) return true;
  const conn = (
    navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType && ["slow-2g", "2g", "3g"].includes(conn.effectiveType)) return true;
  return false;
}

/** First-visit preloader (M1): desktop only, ~1.1s total, session-gated. */
export function Preloader() {
  const { mode } = useMotionMode();
  const [skip] = useState(preloaderSkipped);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  const hidden = skip || mode !== "full" || gone;

  useEffect(() => {
    if (skip || mode !== "full") return;
    let raf = 0;
    let hideTimer = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / 650, 1);
      setCount(Math.round(t * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setDone(true);
        try {
          window.sessionStorage.setItem(PRELOADER_KEY, "1");
        } catch {
          /* ignore */
        }
        hideTimer = window.setTimeout(() => setGone(true), 520);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hideTimer);
    };
  }, [skip, mode]);

  if (hidden) return null;
  return (
    <div className={`preloader${done ? " is-done" : ""}`} aria-hidden="true">
      <Logo />
      <div className="preloader-bar">
        <div className="preloader-bar-fill" style={{ transform: `scaleX(${count / 100})` }} />
      </div>
      <div className="preloader-count">{String(count).padStart(3, "0")} / 100</div>
    </div>
  );
}

/**
 * Consent banner — rendered only when an analytics/ads tag is configured
 * (GA4 / Meta Pixel env). Tags never load before acceptance.
 */
export function ConsentBanner() {
  const [visible, setVisible] = useState(
    () => analyticsConfigured() && hasAnalyticsConsent() === null,
  );
  if (!visible) return null;
  const choose = (v: "accepted" | "declined") => {
    setAnalyticsConsent(v);
    setVisible(false);
  };
  return (
    <div className="consent-banner" role="region" aria-label="Analytics and advertising consent">
      <p>
        We use measurement and advertising tags only with your permission. Declining keeps basic,
        cookie-free analytics. See our <a href="/privacy">Privacy Policy</a>.
      </p>
      <div className="consent-actions">
        <Button variant="primary" onClick={() => choose("accepted")}>
          Accept
        </Button>
        <Button variant="ghost" onClick={() => choose("declined")}>
          Decline
        </Button>
      </div>
    </div>
  );
}
