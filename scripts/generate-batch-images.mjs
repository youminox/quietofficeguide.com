#!/usr/bin/env node
/**
 * Concurrent batch image generator (< 100 KB .webp) for quietofficeguide.com
 * Reads data/seo-plan.json, finds items whose image does not yet exist (or pass --slugs a,b,c),
 * generates realistic medium-quality images via Supabase Edge Function `quietofficeguide-images`,
 * compresses strictly < 100 KB with sharp, and updates data/used-image-prompts.json.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const LEDGER_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/quietofficeguide-images";
const TOKEN = "qog-img-2026";
const MAX_BYTES = 99_500;
const CONCURRENCY = 5;

const ANGLES = [
  "35mm eye-level editorial framing",
  "50mm shallow depth-of-field close-up",
  "24mm wide corner perspective",
  "45-degree three-quarter desk angle",
  "low-angle architectural shot",
  "85mm tight detail shot",
  "overhead flat-lay composition",
];

const LIGHTING = [
  "soft morning window daylight",
  "warm late-afternoon golden sunbeam",
  "crisp overcast north-facing daylight",
  "balanced warm-white 3500K desk lamp + natural ambient",
  "clean diffused studio-grade home office lighting",
  "subtle evening task light with soft shadows",
];

const PALETTES = [
  "warm oak, charcoal felt, and off-white drywall",
  "sage green accents, walnut desk, and slate gray",
  "navy acoustic tiles, brushed aluminum, and cream",
  "sandstone beige, matte black hardware, and natural linen",
  "terracotta warmth, light birch wood, and cool gray",
];

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      args[k] = v;
    }
  }
  return args;
}

async function compressUnder100KB(rawBuffer, outPath) {
  for (const width of [800, 720, 640]) {
    const height = Math.round((width * 9) / 16);
    const resized = sharp(rawBuffer).resize(width, height, { fit: "cover", position: "center" });
    for (const quality of [78, 70, 62, 54, 46, 38]) {
      const buf = await resized.clone().webp({ quality, effort: 6 }).toBuffer();
      if (buf.byteLength <= MAX_BYTES) {
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, buf);
        return { bytes: buf.byteLength, width, height, quality };
      }
    }
  }
  const fallback = await sharp(rawBuffer).resize(600, 338, { fit: "cover" }).webp({ quality: 35, effort: 6 }).toBuffer();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, fallback);
  return { bytes: fallback.byteLength, width: 600, height: 338, quality: 35 };
}

async function generateOne(item, indexSeed) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size <= MAX_BYTES) {
    return { ok: true, slug: item.slug, skipped: true, bytes: fs.statSync(outPath).size };
  }

  const angle = ANGLES[(item.id + indexSeed) % ANGLES.length];
  const lighting = LIGHTING[(item.id * 2 + indexSeed) % LIGHTING.length];
  const palette = PALETTES[(item.id * 3 + indexSeed) % PALETTES.length];
  const finalPrompt = `${item.uniqueVisualBrief}. Shot with ${angle}, ${lighting}, color palette featuring ${palette}. Realistic US home office photograph, natural textures, no text or labels.`;

  let resJson = null;
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const resp = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-qog-token": TOKEN },
        body: JSON.stringify({ slug: item.slug, prompt: finalPrompt }),
      });
      resJson = await resp.json();
      if (resp.ok && resJson?.ok && resJson?.b64) break;
      lastErr = resJson?.error || `HTTP ${resp.status}`;
    } catch (e) {
      lastErr = e.message;
    }
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }

  if (!resJson?.b64) {
    return { ok: false, slug: item.slug, error: lastErr || "No image" };
  }

  const meta = await compressUnder100KB(Buffer.from(resJson.b64, "base64"), outPath);
  return {
    ok: true,
    slug: item.slug,
    model: resJson.model,
    bytes: meta.bytes,
    dimensions: `${meta.width}x${meta.height}`,
    ledgerEntry: {
      slug: item.slug,
      subject: item.primaryKeyword.slice(0, 80),
      action: "realistic home office acoustic setup",
      setting: `US home office (${item.cluster})`,
      lighting,
      palette,
      cameraAngle: angle,
      promptSummary: finalPrompt.slice(0, 220),
      bytes: meta.bytes,
      dimensions: `${meta.width}x${meta.height}`,
      createdAt: new Date().toISOString(),
    },
  };
}

async function main() {
  const args = parseArgs(process.argv);
  const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
  const ledger = fs.existsSync(LEDGER_PATH) ? JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8")) : [];
  const ledgerMap = new Map(ledger.map((e) => [e.slug, e]));

  let targets = [];
  if (args.slugs) {
    const wanted = new Set(args.slugs.split(",").map((s) => s.trim()).filter(Boolean));
    targets = plan.filter((p) => wanted.has(p.slug));
  } else {
    const limit = Number(args.limit || 25);
    targets = plan
      .filter((p) => !fs.existsSync(path.join(OUT_DIR, `${p.slug}.webp`)) || fs.statSync(path.join(OUT_DIR, `${p.slug}.webp`)).size >= 102400)
      .slice(0, limit);
  }

  console.log(`Generating ${targets.length} images (concurrency=${CONCURRENCY})...`);
  let idx = 0;
  let okCount = 0;
  let failCount = 0;

  async function worker() {
    while (idx < targets.length) {
      const i = idx++;
      const item = targets[i];
      const res = await generateOne(item, i);
      if (res.ok) {
        okCount++;
        if (res.ledgerEntry) ledgerMap.set(res.slug, res.ledgerEntry);
        if (!res.skipped) {
          console.log(`[${okCount}/${targets.length}] ${res.slug}.webp (${res.bytes} B, ${res.model})`);
        }
      } else {
        failCount++;
        console.error(`[FAIL] ${res.slug}: ${res.error}`);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  fs.writeFileSync(LEDGER_PATH, JSON.stringify([...ledgerMap.values()], null, 2) + "\n", "utf8");
  console.log(JSON.stringify({ ok: failCount === 0, generated: okCount, failed: failCount }));
  if (failCount > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
