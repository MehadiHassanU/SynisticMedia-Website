#!/usr/bin/env node
/**
 * Renders public/og/*.svg templates to 1200×630 PNGs (social scrapers
 * require raster OG images). Requires Playwright Chromium:
 *   npx playwright install chromium && node scripts/render-og.mjs
 */
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ogDir = join(root, "public", "og");

let chromium;
try {
  ({ chromium } = await import("@playwright/test"));
} catch {
  console.error("render-og: @playwright/test not installed. Run `npm ci` first.");
  process.exit(1);
}

const browser = await chromium.launch();
try {
  for (const file of readdirSync(ogDir)
    .filter((f) => f.endsWith(".svg"))
    .sort()) {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.goto(`file://${join(ogDir, file).replaceAll("\\", "/")}`);
    await page.waitForTimeout(250);
    const out = join(ogDir, file.replace(/\.svg$/, ".png"));
    await page.screenshot({ path: out });
    await page.close();
    console.log(`render-og: ${file} → ${file.replace(/\.svg$/, ".png")}`);
  }
} finally {
  await browser.close();
}
