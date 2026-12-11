#!/usr/bin/env node
/**
 * Generates public/sitemap.xml, public/robots.txt and OG-card SVG templates
 * (public/og/*.svg → render PNGs with scripts/render-og.mjs).
 * Run: npm run gen-seo
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const siteUrl = (process.env.VITE_SITE_URL || "https://synisticmedia.com").replace(/\/+$/, "");
const lastmod = new Date().toISOString().slice(0, 10);

const routes = [
  {
    path: "/",
    file: "home",
    label: "Daycare Enrollment Marketing",
    sub: "Facebook & Instagram ads — exclusively for daycares",
  },
  {
    path: "/services",
    file: "services",
    label: "Our Services",
    sub: "Lead generation · Campaigns · Reporting",
  },
  {
    path: "/how-it-works",
    file: "how-it-works",
    label: "How It Works",
    sub: "From first call to full classrooms in ~3 weeks",
  },
  {
    path: "/about",
    file: "about",
    label: "About Synistic",
    sub: "Founder-led. Niche only. Results driven.",
  },
  {
    path: "/contact",
    file: "contact",
    label: "Book a Strategy Call",
    sub: "Free 30 minutes · No contracts · You own your account",
  },
  { path: "/privacy", file: "privacy", label: "Privacy Policy", sub: "How we handle your data" },
  { path: "/terms", file: "terms", label: "Terms of Service", sub: "The rules of this website" },
];

const xmlEscape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${xmlEscape(siteUrl + (r.path === "/" ? "/" : r.path))}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${r.path === "/" ? "weekly" : "monthly"}</changefreq>
    <priority>${r.path === "/" ? "1.0" : "0.8"}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

function ogSvg({ label, sub }) {
  const words = label.split(" ");
  const mid = Math.ceil(words.length / 2);
  const line1 = xmlEscape(words.slice(0, mid).join(" "));
  const line2 = xmlEscape(words.slice(mid).join(" "));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#050505"/>
  <rect x="0" y="0" width="1200" height="14" fill="#44B1F1"/>
  <g font-family="Arial, Helvetica, sans-serif" fill="#FFFFFF">
    <text x="80" y="250" font-size="92" font-weight="900" letter-spacing="-2">${line1}</text>
    <text x="80" y="352" font-size="92" font-weight="900" letter-spacing="-2"><tspan fill="#44B1F1">${line2 || " "}</tspan></text>
    <text x="82" y="432" font-size="34" fill="#9A9A9A">${xmlEscape(sub)}</text>
  </g>
  <text x="82" y="552" font-family="Arial, Helvetica, sans-serif" font-size="26" letter-spacing="4" fill="#44B1F1">SYNISTIC MEDIA</text>
  <text x="82" y="588" font-family="Arial, Helvetica, sans-serif" font-size="22" letter-spacing="2" fill="#666666">${xmlEscape(siteUrl.replace("https://", ""))}</text>
</svg>
`;
}

mkdirSync(join(root, "public", "og"), { recursive: true });
writeFileSync(join(root, "public", "sitemap.xml"), sitemap);
writeFileSync(join(root, "public", "robots.txt"), robots);
for (const r of routes) {
  writeFileSync(join(root, "public", "og", `${r.file}.svg`), ogSvg(r));
}
console.log(`gen-seo: wrote sitemap.xml, robots.txt, ${routes.length} OG templates for ${siteUrl}`);
