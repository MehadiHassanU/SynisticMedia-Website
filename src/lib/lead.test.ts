import { afterEach, describe, expect, it, vi } from "vitest";
import { submitLead } from "./lead";

const payload = {
  name: "Jane Doe",
  email: "jane@example.com",
  daycareName: "Little Stars",
  phone: "",
  message: "Help",
  step: "goal" as const,
  website: "",
  formStartedAt: Date.now() - 5000,
  turnstileToken: "tok",
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("submitLead", () => {
  it("maps a 202 response to success", async () => {
    vi.stubEnv("VITE_LEAD_ENDPOINT", "https://api.example.test/leads");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ id: "abc" }), { status: 202 })),
    );
    const res = await submitLead(payload);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.id).toBe("abc");
  });

  it("maps 429 to a rate-limited result without leaking server text", async () => {
    vi.stubEnv("VITE_LEAD_ENDPOINT", "https://api.example.test/leads");
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: "table leads does not exist" }), { status: 429 }),
      ),
    );
    const res = await submitLead(payload);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.code).toBe("rate-limited");
      expect(res.message).not.toContain("leads");
    }
  });

  it("maps a network failure to a generic error", async () => {
    vi.stubEnv("VITE_LEAD_ENDPOINT", "https://api.example.test/leads");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("fetch failed");
      }),
    );
    const res = await submitLead(payload);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("network");
  });

  it("blocks a filled honeypot without calling fetch", async () => {
    vi.stubEnv("VITE_LEAD_ENDPOINT", "https://api.example.test/leads");
    const fetchMock = vi.fn(async () => new Response("{}", { status: 202 }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await submitLead({ ...payload, website: "http://spam.example" });
    expect(res.ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
