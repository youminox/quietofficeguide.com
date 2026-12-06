#!/usr/bin/env node
/**
 * Resumable Stage 2 batch runner:
 * Loops through pending items in data/seo-plan.json in batches of 25,
 * authors articles, generates <100KB .webp images, marks completed, audits,
 * and runs `npm run build` every 4 batches and upon reaching 400/400.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");

function getCounts() {
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  const completed = plan.filter((p) => p.status === "completed").length;
  return { total: plan.length, completed, pending: plan.length - completed };
}

let batchNum = 0;
while (true) {
  const { total, completed, pending } = getCounts();
  if (pending === 0) {
    console.log(`ALL ${completed}/${total} COMPLETED!`);
    break;
  }
  batchNum++;
  console.log(`\n=== BATCH ${batchNum} | Completed: ${completed}/${total} | Pending: ${pending} ===`);
  execSync("node scripts/author-batch.mjs 25", { stdio: "inherit" });
  execSync("node scripts/generate-batch-images.mjs --limit 25", { stdio: "inherit" });
  execSync("node scripts/mark-batch-completed.mjs", { stdio: "inherit" });
  execSync("node scripts/audit-site.mjs", { stdio: "inherit" });

  if (batchNum % 4 === 0) {
    console.log(`\n--- Periodic build check after batch ${batchNum} ---`);
    execSync("npm run build", { stdio: "inherit" });
  }
}

console.log("\n--- Final audit and production build (400/400) ---");
execSync("node scripts/audit-site.mjs", { stdio: "inherit" });
execSync("npm run build", { stdio: "inherit" });
