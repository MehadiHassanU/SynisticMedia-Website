#!/usr/bin/env node
/**
 * Runs Lighthouse (mobile profile, simulated throttling) against a local
 * `vite preview` of the production build. Uses the Playwright-downloaded
 * Chromium when available (or CHROME_PATH / system Chrome).
 *
 *   npm run build && node scripts/lighthouse.mjs [url-path]
 *
 * Writes test-results/lighthouse-report.json and prints category scores
 * plus LCP/CLS/TBT. Exits non-zero if any category is below the gate.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PORT = 4173;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const targetPath = process.argv[2] || "/";

function findChrome() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) {
    return { path: process.env.CHROME_PATH, headlessShell: process.env.CHROME_PATH.includes("headless-shell") };
  }
  const base = join(process.env.LOCALAPPDATA ?? "", "ms-playwright");
  if (existsSync(base)) {
    // Prefer the full Chromium build (headless shell rejects remote debugging flags).
    const dirs = readdirSync(base).filter((d) => d.startsWith("chromium"));
    const candidates = [];
    for (const dir of dirs) {
      for (const sub of ["chrome-win64", "chrome-headless-shell-win64", "chrome-mac-arm64", "chrome-headless-shell-mac-arm64"]) {
        for (const exe of ["chrome.exe", "chrome-headless-shell.exe", "chrome-headless-shell", "Google Chrome for Testing"]) {
          const p = join(base, dir, sub, exe);
          if (existsSync(p)) candidates.push({ path: p, headlessShell: exe.includes("headless-shell") });
        }
      }
    }
    candidates.sort((a, b) => Number(a.headlessShell) - Number(b.headlessShell));
    if (candidates[0]) return candidates[0];
  }
  return { path: undefined, headlessShell: false };
}

const viteBin = join(process.cwd(), "node_modules", "vite", "bin", "vite.js");
if (!existsSync(viteBin)) {
  console.error("lighthouse: vite not found — run `npm ci` first.");
  process.exit(1);
}
const server = spawn(process.execPath, [viteBin, "preview", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"], {
  stdio: "ignore",
});

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(ORIGIN, { redirect: "manual" });
      if (res.status < 500) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("preview server did not start");
}

let exitCode = 1;
let chromeProc;
try {
  await waitForServer();
  const lighthouse = (await import("lighthouse")).default;
  const { path: chromePath, headlessShell } = findChrome();
  if (!chromePath) throw new Error("no Chromium found (run `npx playwright install chromium` or set CHROME_PATH)");
  // Launch Chromium ourselves and connect Lighthouse to its debugging port —
  // the bundled launcher does not reliably honour a custom chromePath here.
  const DEBUG_PORT = 9223;
  const { mkdtempSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const userDataDir = mkdtempSync(join(tmpdir(), "synistic-lh-"));
  chromeProc = spawn(
    chromePath,
    [
      ...(headlessShell ? [] : ["--headless=new"]),
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      `--remote-debugging-port=${DEBUG_PORT}`,
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );
  let debugReady = false;
  for (let i = 0; i < 60 && !debugReady; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
      debugReady = r.ok;
    } catch {
      /* not up yet */
    }
    if (!debugReady) await new Promise((r) => setTimeout(r, 500));
  }
  if (!debugReady) throw new Error("Chromium debugging port never opened");

  const runnerResult = await lighthouse(`${ORIGIN}${targetPath}`, {
    port: DEBUG_PORT,
    onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    output: "json",
    logLevel: "error",
    formFactor: process.env.LH_FORM === "desktop" ? "desktop" : "mobile",
    ...(process.env.LH_FORM === "desktop" ? { screenEmulation: { disabled: true } } : {}),
    throttlingMethod: "devtools",
  });
  if (!runnerResult?.lhr) throw new Error("Lighthouse produced no result");

  const { lhr } = runnerResult;
  mkdirSync(join(process.cwd(), "test-results"), { recursive: true });
  writeFileSync(join(process.cwd(), "test-results", "lighthouse-report.json"), JSON.stringify(lhr, null, 2));

  const gates = { performance: 90, accessibility: 90, "best-practices": 90, seo: 90 };
  let ok = true;
  for (const [cat, gate] of Object.entries(gates)) {
    const score = Math.round((lhr.categories[cat]?.score ?? 0) * 100);
    console.log(`${score >= gate ? "PASS" : "FAIL"}  ${cat}: ${score} (gate ${gate})`);
    if (score < gate) ok = false;
  }
  const audit = (id) => lhr.audits[id]?.displayValue ?? "n/a";
  console.log(`\nLCP ${audit("largest-contentful-paint")} · CLS ${audit("cumulative-layout-shift")} · TBT ${audit("total-blocking-time")} · FCP ${audit("first-contentful-paint")}`);
  exitCode = ok ? 0 : 1;
} catch (err) {
  console.error("lighthouse: FAILED —", err instanceof Error ? err.message : String(err));
} finally {
  chromeProc?.kill("SIGTERM");
  server.kill("SIGTERM");
}
process.exit(exitCode);
