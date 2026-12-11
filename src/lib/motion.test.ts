import { describe, expect, it } from "vitest";
import { resolveMotion } from "./motion";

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
