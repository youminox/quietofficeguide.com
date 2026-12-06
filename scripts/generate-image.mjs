#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB .webp) for quietofficeguide.com
 * Calls Supabase Edge Function `quietofficeguide-images` (OpenAI ChatGPT Image quality="medium"),
 * optimizes via `sharp` to strictly < 100 KB (102,400 bytes, target <= 95,000 bytes),
 * and enforces anti-similarity via `data/used-image-prompts.json`.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug> --prompt "<brief>" [--subject "..."] [--setting "..."] [--lighting "..."] [--palette "..."] [--angle "..."]
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/quietofficeguide-images";
const TOKEN = "qog-img-2026";
const LEDGER_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const MAX_BYTES = 99_500; // Strictly < 100 KB (102,400 bytes)

const VARIATION_ANGLES = [
  "35mm eye-level editorial framing",
  "50mm shallow depth-of-field close-up",
  "24mm wide corner perspective",
  "45-degree three-quarter desk angle",
  "low-angle architectural shot",
  "85mm tight detail shot",
  "overhead flat-lay composition",
];

const VARIATION_LIGHTING = [
  "soft morning window daylight",
  "warm late-afternoon golden sunbeam",
  "crisp overcast north-facing daylight",
  "balanced warm-white 3500K desk lamp + natural ambient",
  "clean diffused studio-grade home office lighting",
  "subtle evening task light with soft shadows",
];

const VARIATION_PALETTES = [
  "warm oak, charcoal felt, and off-white drywall",
  "sage green accents, walnut desk, and slate gray",
  "navy acoustic tiles, brushed aluminum, and cream",
  "sandstone beige, matte black hardware, and natural linen",
  "terracotta warmth, light birch wood, and cool gray",
];

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith("--")) {
      const key = k.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      args[key] = val;
    }
  }
  return args;
}

function readLedger() {
  if (!fs.existsSync(LEDGER_PATH)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function writeLedger(entries) {
  fs.mkdirSync(path.dirname(LEDGER_PATH), { recursive: true });
  fs.writeFileSync(LEDGER_PATH, JSON.stringify(entries, null, 2) + "\n", "utf8");
}

function pickUniqueVariation(ledger, slug, requested = {}) {
  const idx = ledger.length + [...slug].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const recentCombos = new Set(
    ledger.slice(-25).map((e) => `${e.lighting}|${e.cameraAngle}|${e.palette}`)
  );

  let angle = requested.angle || VARIATION_ANGLES[idx % VARIATION_ANGLES.length];
  let lighting = requested.lighting || VARIATION_LIGHTING[idx % VARIATION_LIGHTING.length];
  let palette = requested.palette || VARIATION_PALETTES[idx % VARIATION_PALETTES.length];

  let attempt = 0;
  while (recentCombos.has(`${lighting}|${angle}|${palette}`) && attempt < 15) {
    attempt++;
    angle = VARIATION_ANGLES[(idx + attempt) % VARIATION_ANGLES.length];
    lighting = VARIATION_LIGHTING[(idx + attempt * 2) % VARIATION_LIGHTING.length];
    palette = VARIATION_PALETTES[(idx + attempt * 3) % VARIATION_PALETTES.length];
  }

  return { angle, lighting, palette };
}

async function compressUnder100KB(rawBuffer, outPath) {
  const widths = [800, 720, 640];
  const qualities = [78, 70, 62, 54, 46, 38];

  for (const width of widths) {
    const height = Math.round((width * 9) / 16);
    const resized = sharp(rawBuffer).resize(width, height, { fit: "cover", position: "center" });

    for (const quality of qualities) {
      const buf = await resized.clone().webp({ quality, effort: 6 }).toBuffer();
      if (buf.byteLength <= MAX_BYTES) {
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, buf);
        return { bytes: buf.byteLength, width, height, quality };
      }
    }
  }

  // Final fallback
  const fallback = await sharp(rawBuffer)
    .resize(600, 338, { fit: "cover" })
    .webp({ quality: 35, effort: 6 })
    .toBuffer();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, fallback);
  return { bytes: fallback.byteLength, width: 600, height: 338, quality: 35 };
}

async function main() {
  const args = parseArgs(process.argv);
  const slug = args.slug;
  const basePrompt = args.prompt;
  if (!slug || !basePrompt) {
    console.error("Usage: node scripts/generate-image.mjs --slug <slug> --prompt \"<brief>\"");
    process.exit(1);
  }

  const outPath = path.join(OUT_DIR, `${slug}.webp`);
  if (fs.existsSync(outPath) && args.force !== "true") {
    const stat = fs.statSync(outPath);
    if (stat.size <= MAX_BYTES) {
      console.log(JSON.stringify({ ok: true, slug, skipped: true, bytes: stat.size, path: outPath }));
      return;
    }
  }

  const ledger = readLedger();
  const { angle, lighting, palette } = pickUniqueVariation(ledger, slug, args);

  const subject = args.subject || basePrompt.split(",")[0].slice(0, 80);
  const action = args.action || "realistic home office acoustic setup";
  const setting = args.setting || "modern US remote-work home office";

  const finalPrompt = `${basePrompt}. Shot with ${angle}, ${lighting}, color palette featuring ${palette}. Realistic photograph, natural textures, no text or labels.`;

  let resJson = null;
  let lastErr = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const resp = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-qog-token": TOKEN,
        },
        body: JSON.stringify({ slug, prompt: finalPrompt }),
      });
      resJson = await resp.json();
      if (resp.ok && resJson?.ok && resJson?.b64) break;
      lastErr = resJson?.error || `HTTP ${resp.status}`;
    } catch (e) {
      lastErr = e.message;
    }
    await new Promise((r) => setTimeout(r, 2000 * attempt));
  }

  if (!resJson?.b64) {
    console.error(JSON.stringify({ ok: false, slug, error: lastErr || "No image returned" }));
    process.exit(1);
  }

  const rawBuf = Buffer.from(resJson.b64, "base64");
  const meta = await compressUnder100KB(rawBuf, outPath);

  if (meta.bytes >= 102400) {
    console.error(JSON.stringify({ ok: false, slug, error: `Compressed file still >= 100KB (${meta.bytes})` }));
    process.exit(1);
  }

  const updatedLedger = ledger.filter((e) => e.slug !== slug);
  updatedLedger.push({
    slug,
    subject,
    action,
    setting,
    lighting,
    palette,
    cameraAngle: angle,
    promptSummary: finalPrompt.slice(0, 220),
    bytes: meta.bytes,
    dimensions: `${meta.width}x${meta.height}`,
    createdAt: new Date().toISOString(),
  });
  writeLedger(updatedLedger);

  console.log(
    JSON.stringify({
      ok: true,
      slug,
      model: resJson.model,
      bytes: meta.bytes,
      dimensions: `${meta.width}x${meta.height}`,
      quality: meta.quality,
      path: `/images/articles/${slug}.webp`,
    })
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
