#!/usr/bin/env node
/**
 * Validates data/seo-plan.json against strict anti-cannibalization and count rules:
 * - Exactly 100 transactional + 300 informational = 400 total
 * - 0 duplicate slugs
 * - 0 duplicate primaryKeywords
 * - 0 commercial intent words ("best ", "buyer's guide", "review") in informational titles
 * - Every targetTransactionalSlug points to an existing transactional slug
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
const raw = fs.readFileSync(PLAN_PATH, "utf8");
const plan = JSON.parse(raw);

if (!Array.isArray(plan)) {
  console.error("FAIL: seo-plan.json must be an array");
  process.exit(1);
}

const trans = plan.filter((x) => x.type === "transactional");
const info = plan.filter((x) => x.type === "informational");

const errors = [];
if (trans.length !== 100) errors.push(`Expected 100 transactional, got ${trans.length}`);
if (info.length !== 300) errors.push(`Expected 300 informational, got ${info.length}`);
if (plan.length !== 400) errors.push(`Expected 400 total, got ${plan.length}`);

const slugs = new Set();
const keywords = new Set();
const transSlugs = new Set(trans.map((t) => t.slug));

for (const item of plan) {
  if (!item.id || !item.slug || !item.primaryKeyword || !item.title || !item.cluster) {
    errors.push(`Missing required field in id=${item.id}`);
  }
  if (slugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugs.add(item.slug);

  const kw = item.primaryKeyword.toLowerCase().trim();
  if (keywords.has(kw)) errors.push(`Duplicate primaryKeyword: ${kw}`);
  keywords.add(kw);

  if (item.type === "informational") {
    if (/\b(best|top \d+|buyer'?s guide|review)\b/i.test(item.title)) {
      errors.push(`Informational title has commercial intent: "${item.title}" (${item.slug})`);
    }
    if (!transSlugs.has(item.targetTransactionalSlug)) {
      errors.push(`Invalid targetTransactionalSlug "${item.targetTransactionalSlug}" in ${item.slug}`);
    }
  }
}

if (errors.length > 0) {
  console.error("VALIDATION FAILED:");
  for (const e of errors.slice(0, 30)) console.error(" - " + e);
  process.exit(1);
}

console.log(
  JSON.stringify({
    ok: true,
    total: plan.length,
    transactional: trans.length,
    informational: info.length,
    uniqueSlugs: slugs.size,
    uniqueKeywords: keywords.size,
    clusters: [...new Set(plan.map((p) => p.cluster))].length,
  })
);
