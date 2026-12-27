import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("getSupabaseClient", () => {
  it("returns null when Supabase env is not configured", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "");
    const { getSupabaseClient } = await import("./supabaseClient");
    expect(getSupabaseClient()).toBeNull();
  });

  it("creates a client when URL and key are configured", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "test-key");
    const { getSupabaseClient } = await import("./supabaseClient");
    const client = getSupabaseClient();
    expect(client).not.toBeNull();
    expect(typeof client!.from).toBe("function");
  });
});
