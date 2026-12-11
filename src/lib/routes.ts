import type { ComponentType } from "react";

/**
 * Lazy route loaders — single source for the router and navbar prefetching.
 * Each loader is a dynamic import so Vite code-splits every page.
 */
export const routeLoaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  "/": () => import("../pages/Home"),
  "/services": () => import("../pages/Services"),
  "/how-it-works": () => import("../pages/HowItWorks"),
  "/about": () => import("../pages/About"),
  "/contact": () => import("../pages/Contact"),
  "/privacy": () => import("../pages/Privacy"),
  "/terms": () => import("../pages/Terms"),
};

/** Warm a route chunk on nav hover/focus. Fire-and-forget. */
export function prefetchRoute(path: string) {
  routeLoaders[path]?.().catch(() => {});
}
