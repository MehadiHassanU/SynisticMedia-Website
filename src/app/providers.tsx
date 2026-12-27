import { useEffect } from "react";
import { loadAnalytics } from "../lib/analytics";
import { loadGsap, registerLenis, setScrollLocked, useMotionMode } from "../lib/motion";

/**
 * Global motion wiring (plan §6): Lenis driven by the GSAP ticker so there
 * is exactly one rAF loop; fully disabled under reduced motion.
 * Both libraries are lazy-loaded to keep the entry chunk lean.
 */
export default function MotionRuntime() {
  const { mode } = useMotionMode();

  useEffect(() => {
    loadAnalytics();
  }, []);

  useEffect(() => {
    if (mode !== "full") return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{ gsap, ScrollTrigger }, lenisMod] = await Promise.all([loadGsap(), import("lenis")]);
      if (cancelled) return;
      const Lenis = lenisMod.default;
      const lenis = new Lenis({ autoRaf: false, lerp: 0.09, wheelMultiplier: 1 });
      registerLenis(lenis);
      // Menu may have opened before this lazy instance existed.
      setScrollLocked(document.body.classList.contains("menu-open"));
      const onScroll = () => ScrollTrigger.update();
      lenis.on("scroll", onScroll);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis.off("scroll", onScroll);
        registerLenis(null);
        lenis.destroy();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [mode]);

  return null;
}
