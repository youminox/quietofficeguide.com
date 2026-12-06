#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const SITE_URL = "https://quietofficeguide.com";
const PLAN = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "seo-plan.json"), "utf8"));
const CATEGORIES = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "data", "categories.json"), "utf8"));
const TODAY = "2026-12-06";

const urls = [
  { loc: `${SITE_URL}/`, lastmod: TODAY, changefreq: "weekly", priority: "1.0" },
  { loc: `${SITE_URL}/guides/`, lastmod: TODAY, changefreq: "daily", priority: "0.9" },
  { loc: `${SITE_URL}/privacy-policy/`, lastmod: TODAY, changefreq: "yearly", priority: "0.3" },
  { loc: `${SITE_URL}/terms-of-service/`, lastmod: TODAY, changefreq: "yearly", priority: "0.3" },
  { loc: `${SITE_URL}/affiliate-disclosure/`, lastmod: TODAY, changefreq: "yearly", priority: "0.3" },
  { loc: `${SITE_URL}/legal-notice/`, lastmod: TODAY, changefreq: "yearly", priority: "0.3" },
  ...CATEGORIES.map((c) => ({
    loc: `${SITE_URL}/category/${c.slug}/`,
    lastmod: TODAY,
    changefreq: "weekly",
    priority: "0.85",
  })),
  ...PLAN.map((a) => ({
    loc: `${SITE_URL}/${a.slug}/`,
    lastmod: TODAY,
    changefreq: "monthly",
    priority: a.type === "transactional" ? "0.85" : "0.75",
  })),
];

const xml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls
    .map(
      (u) =>
        `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
    )
    .join("\n") +
  `\n</urlset>\n`;

fs.writeFileSync(path.join(ROOT, "public", "sitemap.xml"), xml, "utf8");
console.log(JSON.stringify({ ok: true, urls: urls.length, path: "public/sitemap.xml" }));
