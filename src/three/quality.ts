export interface HeroQuality {
  /** devicePixelRatio cap */
  dpr: number;
  /** 0 = high, 1 = medium, 2 = low */
  tier: number;
}

/** Pick a quality tier from device capability (M3 degrade ladder). */
export function heroQuality(): HeroQuality {
  if (typeof window === "undefined") return { dpr: 1, tier: 2 };
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const nav = navigator as Navigator & { deviceMemory?: number; hardwareConcurrency?: number };
  const lowMem = typeof nav.deviceMemory === "number" && nav.deviceMemory < 4;
  const lowCpu = typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4;
  if (lowMem || (mobile && lowCpu)) return { dpr: 1, tier: 2 };
  if (mobile) return { dpr: 1.5, tier: 1 };
  return { dpr: 2, tier: 0 };
}

export function nextLowerDpr(current: number): number | null {
  if (current > 1.5) return 1.5;
  if (current > 1) return 1;
  return null;
}
