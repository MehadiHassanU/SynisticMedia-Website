import { defineConfig, devices } from "@playwright/test";

/**
 * Stress gate (plan Phase 8), Chromium locally. The CI workflow mirrors this;
 * Firefox/WebKit projects can be added where browser download time allows.
 * PW_PORT overrides the dev-server port (default 5173; CI default).
 */
const PORT = process.env.PW_PORT ?? "5173";
const ORIGIN = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests",
  timeout: 90_000,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: ORIGIN,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort --host 127.0.0.1`,
    url: ORIGIN,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    // Deterministic env: e2e exercises the dev-simulated submit path, so a
    // developer's real .env.local (Supabase endpoint) must not leak in.
    env: {
      VITE_SUPABASE_URL: "",
      VITE_SUPABASE_ANON_KEY: "",
      VITE_LEAD_ENDPOINT: "",
    },
  },
});
