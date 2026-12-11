import { describe, expect, it } from "vitest";
import { site } from "./site";

describe("site content integrity", () => {
  it("nav includes How It Works (D13) and every route is unique", () => {
    const paths = site.nav.map((n) => n.to);
    expect(paths).toContain("/how-it-works");
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("has exactly three services, each with deliverables", () => {
    expect(site.services).toHaveLength(3);
    for (const s of site.services) expect(s.deliverables.length).toBeGreaterThanOrEqual(3);
  });

  it("has four process steps in order with client-provided notes", () => {
    expect(site.process.map((p) => p.id)).toEqual([1, 2, 3, 4]);
    for (const p of site.process) expect(p.youProvide.length).toBeGreaterThan(0);
  });

  it("labels sample metrics and testimonials as sample", () => {
    for (const m of site.metrics) expect(m.sample).toBe(true);
    for (const t of site.testimonials) expect(t.sample).toBe(true);
  });

  it("has at least four FAQs with real answers", () => {
    expect(site.faqs.length).toBeGreaterThanOrEqual(4);
    for (const f of site.faqs) expect(f.answer.length).toBeGreaterThan(40);
  });

  it("exposes clickable contact channels (no placeholder phone)", () => {
    expect(site.contact.email).toContain("@");
    expect(site.contact.phoneHref).toMatch(/^\+?[\d-]+$/);
    expect(site.contact.phoneDisplay).not.toContain("555");
  });
});
