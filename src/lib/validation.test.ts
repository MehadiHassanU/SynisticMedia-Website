import { describe, expect, it } from "vitest";
import { isTooFast, leadSchema } from "./validation";

const valid = {
  name: "Jane Doe",
  email: "Jane@Example.com",
  daycareName: "Little Stars Academy",
  message: "We need enrollment help.",
  step: "goal" as const,
};

describe("leadSchema", () => {
  it("accepts a valid lead and normalizes the email", () => {
    const result = leadSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("jane@example.com");
  });

  it("rejects a one-character name", () => {
    expect(leadSchema.safeParse({ ...valid, name: "J" }).success).toBe(false);
  });

  it("rejects a malformed email", () => {
    expect(leadSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });

  it("rejects an over-long message", () => {
    expect(leadSchema.safeParse({ ...valid, message: "x".repeat(2001) }).success).toBe(false);
  });

  it("rejects an unknown step", () => {
    expect(leadSchema.safeParse({ ...valid, step: "buy-now" }).success).toBe(false);
  });
});

describe("isTooFast", () => {
  it("flags submissions under 2.5s", () => {
    expect(isTooFast(1000, 2000)).toBe(true);
    expect(isTooFast(1000, 4000)).toBe(false);
  });

  it("never flags a missing/invalid start time", () => {
    expect(isTooFast(0, 1000)).toBe(false);
    expect(isTooFast(Number.NaN, 1000)).toBe(false);
  });
});
