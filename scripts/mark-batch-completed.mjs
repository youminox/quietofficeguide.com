#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ART_DIR = path.join(ROOT, "content", "articles");
const IMG_DIR = path.join(ROOT, "public", "images", "articles");

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
let newlyCompleted = 0;

for (const item of plan) {
  if (item.status === "completed") continue;
  const artOk = fs.existsSync(path.join(ART_DIR, `${item.slug}.json`));
  const imgPath = path.join(IMG_DIR, `${item.slug}.webp`);
  const imgOk = fs.existsSync(imgPath) && fs.statSync(imgPath).size < 102400;
  if (artOk && imgOk) {
    item.status = "completed";
    newlyCompleted++;
  }
}

fs.writeFileSync(PLAN_PATH, "[\n" + plan.map((e) => "  " + JSON.stringify(e)).join(",\n") + "\n]\n");
const totalCompleted = plan.filter((p) => p.status === "completed").length;
console.log(JSON.stringify({ ok: true, newlyCompleted, totalCompleted, remaining: plan.length - totalCompleted }));
