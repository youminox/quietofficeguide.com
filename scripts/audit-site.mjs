#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ART_DIR = path.join(ROOT, "content", "articles");
const IMG_DIR = path.join(ROOT, "public", "images", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const completed = plan.filter((p) => p.status === "completed");
const oversized = [];
const missingImages = [];
const missingArticles = [];

for (const item of completed) {
  const artPath = path.join(ART_DIR, `${item.slug}.json`);
  const imgPath = path.join(IMG_DIR, `${item.slug}.webp`);
  if (!fs.existsSync(artPath)) missingArticles.push(item.slug);
  if (!fs.existsSync(imgPath)) {
    missingImages.push(item.slug);
  } else {
    const size = fs.statSync(imgPath).size;
    if (size >= 102400) oversized.push({ slug: item.slug, bytes: size });
  }
}

const ok = oversized.length === 0 && missingImages.length === 0 && missingArticles.length === 0;
console.log(
  JSON.stringify({
    ok,
    totalInPlan: plan.length,
    completed: completed.length,
    pending: plan.length - completed.length,
    oversizedCount: oversized.length,
    missingImagesCount: missingImages.length,
    missingArticlesCount: missingArticles.length,
  })
);
if (!ok) process.exit(1);
