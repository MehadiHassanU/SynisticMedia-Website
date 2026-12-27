import { describe, expect, it, vi } from "vitest";
import { registerLenis, resolveMotion, setScrollLocked } from "./motion";

describe("resolveMotion", () => {
  it("honors the OS reduced-motion preference when nothing is stored", () => {
    expect(resolveMotion(true, null)).toBe("reduced");
    expect(resolveMotion(false, null)).toBe("full");
  });

  it("stored manual choice wins over the OS preference", () => {
    expect(resolveMotion(true, "full")).toBe("full");
    expect(resolveMotion(false, "reduced")).toBe("reduced");
  });
});

describe("scroll lock registry", () => {
  it("stops and starts the registered Lenis handle", () => {
    const fake = { stop: vi.fn(), start: vi.fn() };
    registerLenis(fake);
    setScrollLocked(true);
    expect(fake.stop).toHaveBeenCalledTimes(1);
    setScrollLocked(false);
    expect(fake.start).toHaveBeenCalledTimes(1);
    registerLenis(null);
  });

  it("is a no-op when no Lenis instance is registered", () => {
    registerLenis(null);
    expect(() => setScrollLocked(true)).not.toThrow();
    expect(() => setScrollLocked(false)).not.toThrow();
  });
});
