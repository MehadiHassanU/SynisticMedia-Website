#!/usr/bin/env node
/**
 * Prerenders each route to static HTML (dist/<route>/index.html) so
 * non-JS crawlers and social unfurlers see per-route titles/meta/content.
 *
 * Order matters: the pristine Vite template is restored to dist/index.html
 * before EVERY route (the preview server would otherwise serve the
 * previous route's snapshot as the SPA fallback, duplicating head tags).
 * Home goes last. Each snapshot is asserted to contain exactly one
 * <title> (with the route's expected text) and one meta description.
 *
 * Run after `npm run build` (or via `npm run build:prod`).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const indexPath = join(dist, "index.html");
if (!existsSync(indexPath)) {
  console.error("prerender: dist/index.html missing — run `npm run build` first.");
  process.exit(1);
}

const template = readFileSync(indexPath, "utf8");
if (template.includes('property="og:title"') || /<title>Synistic/i.test(template)) {
  console.error(
    "prerender: dist/index.html is not the pristine Vite template (it looks like a previous snapshot). Re-run `npm run build` first.",
  );
  process.exit(1);
}

// Non-home routes first (template restored each time), home last.
const ROUTES = [
  { path: "/services", titleIncludes: "Services" },
  { path: "/how-it-works", titleIncludes: "How It Works" },
  { path: "/about", titleIncludes: "About" },
  { path: "/contact", titleIncludes: "Contact" },
  { path: "/privacy", titleIncludes: "Privacy" },
  { path: "/terms", titleIncludes: "Terms" },
  { path: "/", titleIncludes: "Synistic Media" },
];

const PORT = 4173;
const ORIGIN = `http://127.0.0.1:${PORT}`;

let chromium;
try {
  ({ chromium } = await import("@playwright/test"));
} catch {
  console.error("prerender: @playwright/test not installed. Run `npm ci` first.");
  process.exit(1);
}

const viteBin = join(root, "node_modules", "vite", "bin", "vite.js");
const server = spawn(
  process.execPath,
  [viteBin, "preview", "--port", String(PORT), "--strictPort", "--host", "127.0.0.1"],
  { cwd: root, stdio: "ignore" },
);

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
  throw new Error("vite preview did not start on port " + PORT);
}

/** DOM-based checks (raw regex would also match <title> inside inline SVG). */
function assertSnapshot(route, meta) {
  const problems = [];
  if (meta.titles !== 1) problems.push(`expected 1 head <title>, found ${meta.titles}`);
  if (meta.descriptions !== 1)
    problems.push(`expected 1 meta description, found ${meta.descriptions}`);
  if (meta.canonicals !== 1) problems.push(`expected 1 canonical, found ${meta.canonicals}`);
  if (!meta.titleText.toLowerCase().includes(route.titleIncludes.toLowerCase())) {
    problems.push(`title "${meta.titleText}" does not contain "${route.titleIncludes}"`);
  }
  return problems;
}

let browser;
let failed = false;
try {
  await waitForServer();
  browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  for (const route of ROUTES) {
    // Restore the pristine template so this route renders from a clean head.
    writeFileSync(indexPath, template);
    const page = await context.newPage();
    try {
      await page.goto(`${ORIGIN}${route.path}`, { waitUntil: "networkidle", timeout: 45000 });
    } catch (err) {
      console.warn(
        `prerender: ${route.path} navigation warning (${err.message}); snapshotting anyway`,
      );
    }
    await page.waitForTimeout(900);
    const meta = await page.evaluate(() => ({
      titles: document.head.querySelectorAll("title").length,
      titleText: document.title,
      descriptions: document.head.querySelectorAll('meta[name="description"]').length,
      canonicals: document.head.querySelectorAll('link[rel="canonical"]').length,
    }));
    let html = await page.content();
    if (!/^<!doctype html>/i.test(html.trim())) html = "<!doctype html>\n" + html;
    const problems = assertSnapshot(route, meta);
    if (problems.length > 0) {
      failed = true;
      console.error(`prerender: ${route.path} INVALID — ${problems.join("; ")} (not written)`);
      await page.close();
      continue;
    }
    const outPath = route.path === "/" ? indexPath : join(dist, route.path.slice(1), "index.html");
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, html);
    console.log(`prerender: ${route.path} → ${outPath.replace(root, ".")}`);
    await page.close();
  }
  await context.close();
} finally {
  await browser?.close().catch(() => {});
  server.kill("SIGTERM");
}

if (failed) {
  console.error("prerender: FAILED (see above). dist/ may be incomplete.");
  process.exit(1);
}
console.log("prerender: done — every route has exactly one title/description/canonical.");
