#!/usr/bin/env node
/**
 * Bundle budgets (plan §8). Run after `npm run build`.
 *   initial JS (entry chunk, gzip)  ≤ 180 KB
 *   three.js chunk (lazy, gzip)     ≤ 420 KB
 *   total CSS (gzip)                ≤ 30 KB
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";

const dist = join(process.cwd(), "dist");
const assetsDir = join(dist, "assets");
if (!existsSync(assetsDir)) {
  console.error("check-budget: dist/assets not found — run `npm run build` first.");
  process.exit(1);
}

const gz = (file) => gzipSync(readFileSync(file)).length;
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

const indexHtml = readFileSync(join(dist, "index.html"), "utf8");
const entryMatch = indexHtml.match(/src="(\/assets\/[^"]+\.js)"/);
const entryFile = entryMatch ? join(dist, entryMatch[1]) : null;

const files = readdirSync(assetsDir);
const jsFiles = files.filter((f) => f.endsWith(".js")).map((f) => join(assetsDir, f));
const cssFiles = files.filter((f) => f.endsWith(".css")).map((f) => join(assetsDir, f));
const threeFiles = jsFiles.filter((f) => /three/i.test(f));

const entryGz = entryFile ? gz(entryFile) : 0;
const threeGz = threeFiles.reduce((sum, f) => sum + gz(f), 0);
const cssGz = cssFiles.reduce((sum, f) => sum + gz(f), 0);

const budgets = [
  { name: "Initial JS (entry, gzip)", value: entryGz, limit: 180 * 1024 },
  { name: "Lazy three.js chunk (gzip)", value: threeGz, limit: 420 * 1024 },
  { name: "Total CSS (gzip)", value: cssGz, limit: 30 * 1024 },
];

let failed = false;
for (const b of budgets) {
  const ok = b.value <= b.limit;
  if (!ok) failed = true;
  console.log(`${ok ? "PASS" : "FAIL"}  ${b.name}: ${kb(b.value)} / ≤ ${kb(b.limit)}`);
}

console.log("\nLargest JS assets (raw):");
jsFiles
  .map((f) => ({ f, size: statSync(f).size }))
  .sort((a, b) => b.size - a.size)
  .slice(0, 6)
  .forEach(({ f, size }) => console.log(`  ${f.split(/[\\/]/).pop()}  ${kb(size)}`));

if (failed) {
  console.error("\ncheck-budget: bundle budget exceeded.");
  process.exit(1);
}
console.log("\ncheck-budget: all budgets within limits.");
