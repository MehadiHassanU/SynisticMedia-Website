import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export type MotionMode = "full" | "reduced";

export const MOTION_STORAGE_KEY = "synistic-motion";

export function resolveMotion(prefersReduced: boolean, stored: string | null): MotionMode {
  if (stored === "full" || stored === "reduced") return stored;
  return prefersReduced ? "reduced" : "full";
}

export function systemPrefersReduced(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readStored(): MotionMode | null {
  try {
    const v = window.localStorage.getItem(MOTION_STORAGE_KEY);
    return v === "full" || v === "reduced" ? v : null;
  } catch {
    return null;
  }
}

/* Module-level store so every useMotionMode() caller shares one mode —
   the footer toggle must affect Lenis, cursor, and nav simultaneously. */
let current: MotionMode | null = null;
const listeners = new Set<() => void>();
let mediaWired = false;

function getMode(): MotionMode {
  if (current) return current;
  current = resolveMotion(
    systemPrefersReduced(),
    typeof window === "undefined" ? null : readStored(),
  );
  if (typeof document !== "undefined") document.documentElement.dataset.motion = current;
  return current;
}

function setMode(next: MotionMode) {
  current = next;
  if (typeof document !== "undefined") document.documentElement.dataset.motion = next;
  listeners.forEach((cb) => cb());
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  if (!mediaWired && typeof window !== "undefined" && typeof window.matchMedia === "function") {
    mediaWired = true;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener?.("change", (e: MediaQueryListEvent) => {
      if (!readStored()) setMode(resolveMotion(e.matches, null));
    });
  }
  return () => {
    listeners.delete(cb);
  };
}

export function useMotionMode() {
  const mode = useSyncExternalStore(subscribe, getMode, () => "full" as MotionMode);
  const toggle = useCallback(() => {
    const next: MotionMode = getMode() === "full" ? "reduced" : "full";
    try {
      window.localStorage.setItem(MOTION_STORAGE_KEY, next);
    } catch {
      /* private mode — applies for the session */
    }
    setMode(next);
  }, []);
  return { mode, toggle };
}

/** One-shot IntersectionObserver hook shared by reveal/counter primitives. */
export function useInView<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(
    () => typeof window !== "undefined" && typeof IntersectionObserver === "undefined",
  );
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px 12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, inView]);
  return { ref, inView };
}

interface GsapBundle {
  gsap: (typeof import("gsap"))["default"];
  ScrollTrigger: (typeof import("gsap/ScrollTrigger"))["ScrollTrigger"];
}

let cached: GsapBundle | null = null;
let loading: Promise<GsapBundle> | null = null;

/**
 * Lazy GSAP loader: keeps gsap+ScrollTrigger out of the entry chunk
 * (measured win on mobile Lighthouse). Registers plugins exactly once;
 * safe under StrictMode double-mount.
 */
export function loadGsap(): Promise<GsapBundle> {
  if (cached) return Promise.resolve(cached);
  loading ??= (async (): Promise<GsapBundle> => {
    const [gsapMod, stMod] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
    const gsap = gsapMod.default;
    const ScrollTrigger = stMod.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const bundle: GsapBundle = { gsap, ScrollTrigger };
    cached = bundle;
    return bundle;
  })();
  return loading;
}

export function refreshScrollTriggers() {
  cached?.ScrollTrigger.refresh();
}

/* Lenis instance registry: providers owns the instance (lazy, one rAF loop);
   Navbar asks here to stop/start it for the mobile-menu scroll lock. */
export interface LenisHandle {
  stop: () => void;
  start: () => void;
}

let lenisHandle: LenisHandle | null = null;

export function registerLenis(handle: LenisHandle | null) {
  lenisHandle = handle;
}

export function setScrollLocked(locked: boolean) {
  if (!lenisHandle) return;
  if (locked) lenisHandle.stop();
  else lenisHandle.start();
}
