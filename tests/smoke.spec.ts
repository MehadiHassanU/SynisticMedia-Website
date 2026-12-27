import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const ROUTES: Array<{ path: string; title: RegExp; heading: RegExp }> = [
  { path: "/", title: /Synistic Media/, heading: /we fill daycare/i },
  { path: "/services", title: /Services/, heading: /our expert/i },
  { path: "/how-it-works", title: /How It Works/, heading: /how it works/i },
  { path: "/about", title: /About/, heading: /about synistic/i },
  { path: "/contact", title: /Contact/, heading: /contact us/i },
];

test.describe("routes & metadata", () => {
  for (const route of ROUTES) {
    test(`GET ${route.path} renders with its own title and H1`, async ({ page }) => {
      await page.goto(route.path);
      await expect(page).toHaveTitle(route.title);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(route.heading);
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description && description.length).toBeGreaterThan(50);
    });
  }

  test("unknown route renders the 404 page", async ({ page }) => {
    await page.goto("/definitely-not-a-page");
    await expect(page).toHaveTitle(/not found/i);
    await expect(page.getByRole("heading", { name: /wandered off/i })).toBeVisible();
  });
});

test("pinned process stays fixed while scrolling through it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  // GSAP is lazy-loaded: wait until the pin spacer actually exists.
  await page.waitForSelector(".pin-spacer .process-pin", { timeout: 20000 });
  await page.waitForTimeout(1200);
  const tops = await page.evaluate(async () => {
    const pin = document.querySelector(".process-pin");
    if (!pin) return [];
    const spacer = pin.parentElement as HTMLElement;
    const base = spacer.getBoundingClientRect().top + window.scrollY + 700;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    window.scrollTo(0, base);
    await sleep(1600);
    const t1 = pin.getBoundingClientRect().top;
    window.scrollTo(0, base + 800);
    await sleep(1600);
    const t2 = pin.getBoundingClientRect().top;
    return [t1, t2];
  });
  expect(tops).toHaveLength(2);
  expect(Math.abs(tops[0] - tops[1])).toBeLessThanOrEqual(2);
  expect(tops[0]).toBeGreaterThan(80);
  expect(tops[0]).toBeLessThan(260);
});

async function scrollIntoPin(page: import("@playwright/test").Page) {
  await page.waitForSelector(".pin-spacer .process-pin", { timeout: 20000 });
  await page.evaluate(async () => {
    const pin = document.querySelector(".process-pin") as HTMLElement;
    const spacer = pin.parentElement as HTMLElement;
    const base = spacer.getBoundingClientRect().top + window.scrollY + 800;
    window.scrollTo(0, base);
    await new Promise((r) => setTimeout(r, 1800));
  });
}

test("pinned process shows exactly one step at a time (no overlap)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.waitForSelector(".pin-spacer .process-pin", { timeout: 20000 });
  await page.waitForTimeout(1200);
  const base = await page.evaluate(() => {
    const pin = document.querySelector(".process-pin") as HTMLElement;
    const spacer = pin.parentElement as HTMLElement;
    return spacer.getBoundingClientRect().top + window.scrollY;
  });
  // Sweep the whole pin range (pin starts at base - 18% of viewport height
  // and scrolls += innerHeight * 2.4). Short settles suffice for the
  // no-overlap invariant, which holds at any scrub position, even while
  // Lenis/ScrollTrigger smoothing is lagging the target.
  const samples = 36;
  const startOffset = -120;
  const endOffset = 1950;
  const maxOpacity = [0, 0, 0, 0];
  const violations: Array<string> = [];
  for (let i = 0; i < samples; i++) {
    const offset = Math.round(startOffset + ((endOffset - startOffset) * i) / (samples - 1));
    const opacities = await page.evaluate(async (target: number) => {
      window.scrollTo(0, target);
      await new Promise((r) => setTimeout(r, 200));
      return [...document.querySelectorAll(".process-step > div")].map((el) =>
        Number(getComputedStyle(el).opacity),
      );
    }, base + offset);
    expect(opacities).toHaveLength(4);
    opacities.forEach((opacity, idx) => {
      maxOpacity[idx] = Math.max(maxOpacity[idx], opacity);
    });
    if (opacities.filter((opacity) => opacity > 0.05).length > 1) {
      violations.push(
        `offset ${offset}: ${opacities.map((opacity) => opacity.toFixed(2)).join(", ")}`,
      );
    }
  }
  expect(violations).toEqual([]);
  // Every step (including mid-pin step 2 and last step at pin end) must be
  // seen fully visible at some point in the sweep.
  maxOpacity.forEach((opacity, idx) => {
    expect(opacity, `step ${idx + 1} max opacity ${opacity}`).toBeGreaterThan(0.9);
  });
  // Scrubbing back restores the earlier step alone.
  const back = await page.evaluate(async (target: number) => {
    window.scrollTo(0, target);
    await new Promise((r) => setTimeout(r, 1800));
    return [...document.querySelectorAll(".process-step > div")].map((el) =>
      Number(getComputedStyle(el).opacity),
    );
  }, base + 500);
  expect(back[1]).toBeGreaterThan(0.9);
  expect(back[0]).toBeLessThan(0.1);
  expect(back[3]).toBeLessThan(0.1);
});

test("unpins cleanly on resize to mobile while pinned", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await scrollIntoPin(page);
  await expect(page.locator(".pin-spacer")).toHaveCount(1);
  await page.setViewportSize({ width: 800, height: 900 });
  await page.waitForTimeout(1800);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
  await page.getByRole("heading", { name: /discovery/i }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: /discovery/i })).toBeVisible();
});

test("reduced-motion toggle while pinned unpins and keeps content", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await scrollIntoPin(page);
  await page.getByRole("button", { name: /motion:/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  await page.waitForTimeout(1200);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.getByRole("heading", { name: /discovery/i }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: /discovery/i })).toBeVisible();
});

test("hero has a WebGL canvas or poster fallback", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".hero-field canvas, .hero-poster").first()).toBeAttached();
});

test("mobile menu: keyboard open, Escape closes, focus restored", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.locator(".navbar-toggle");
  await toggle.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(toggle).toBeFocused();
});

test("no horizontal overflow at 390px on home", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("contact form completes in dev mode (simulated endpoint)", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel(/full name/i).fill("Jane Doe");
  await page.getByLabel(/email address/i).fill("jane@example.com");
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByLabel(/daycare \/ preschool name/i).fill("Little Stars Academy");
  await page.getByRole("button", { name: "Fill open seats" }).click();
  await page.getByRole("button", { name: /continue/i }).click();
  await page.getByLabel(/anything we should know/i).fill("Six empty toddler spots.");
  // The anti-bot fill-time gate requires >2.5s in the form.
  await page.waitForTimeout(2800);
  await page.getByRole("button", { name: /submit request/i }).click();
  await expect(page.getByText(/request received/i)).toBeVisible({ timeout: 15000 });
});

test("reduced motion: data-motion=reduced and hero copy fully visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("axe: no serious/critical violations on home and contact", async ({ page }) => {
  for (const path of ["/", "/contact"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle").catch(() => {});
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
  }
});
