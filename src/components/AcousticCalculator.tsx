"use client";

import { useMemo, useState } from "react";
import { AMAZON_PRODUCTS } from "@/lib/amazon";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";

type UnitMode = "imperial" | "metric";

const PANEL_PRESETS = [
  { id: "felt-12", label: '12" × 12" Felt Tile (1 sq ft)', sqft: 1, defaultPack: 12, defaultPrice: 36 },
  { id: "square-24", label: '24" × 24" Panel (4 sq ft)', sqft: 4, defaultPack: 6, defaultPrice: 95 },
  { id: "rect-24x48", label: '24" × 48" Broadband (8 sq ft)', sqft: 8, defaultPack: 4, defaultPrice: 185 },
  { id: "slat-wood", label: 'Wood Slat Panel (~15.5 sq ft)', sqft: 15.5, defaultPack: 2, defaultPrice: 179 },
];

const COVERAGE_GOALS = [
  { id: "light", label: "Light Echo Control", pct: 18, note: "15–20% wall coverage · Carpeted room with curtains" },
  { id: "calls", label: "Video Call Clarity", pct: 25, note: "20–30% wall coverage · Zoom / Teams in spare bedroom" },
  { id: "heavy", label: "Studio / Bare Room", pct: 35, note: "30–40% wall coverage · Hardwood floors & bare drywall" },
];

export default function AcousticCalculator() {
  const [unit, setUnit] = useState<UnitMode>("imperial");
  const [length, setLength] = useState(11);
  const [width, setWidth] = useState(10);
  const [height, setHeight] = useState(8);
  const [coveragePct, setCoveragePct] = useState(25);
  const [presetId, setPresetId] = useState("felt-12");
  const [panelsPerPack, setPanelsPerPack] = useState(12);
  const [pricePerPack, setPricePerPack] = useState(36);

  const selectedPreset = PANEL_PRESETS.find((p) => p.id === presetId) || PANEL_PRESETS[0];

  const handlePresetChange = (id: string) => {
    setPresetId(id);
    const p = PANEL_PRESETS.find((item) => item.id === id);
    if (p) {
      setPanelsPerPack(p.defaultPack);
      setPricePerPack(p.defaultPrice);
    }
  };

  const results = useMemo(() => {
    const factor = unit === "metric" ? 3.28084 : 1;
    const L = Math.max(4, length * factor);
    const W = Math.max(4, width * factor);
    const H = Math.max(6, height * factor);

    const floorSqFt = L * W;
    const totalWallSqFt = 2 * (L + W) * H;
    // Deduct ~12% for standard interior door + window opening
    const netWallSqFt = totalWallSqFt * 0.88;
    const targetSqFt = (netWallSqFt * coveragePct) / 100;

    const exactPanels = Math.max(1, Math.ceil(targetSqFt / selectedPreset.sqft));
    const packsNeeded = Math.max(1, Math.ceil(exactPanels / Math.max(1, panelsPerPack)));
    const totalPanelsBought = packsNeeded * Math.max(1, panelsPerPack);
    const totalCost = packsNeeded * Math.max(1, pricePerPack);
    const costPerSqFt = totalCost / (totalPanelsBought * selectedPreset.sqft);

    return {
      floorSqFt: Math.round(floorSqFt),
      netWallSqFt: Math.round(netWallSqFt),
      targetSqFt: Math.round(targetSqFt),
      exactPanels,
      packsNeeded,
      totalPanelsBought,
      totalCost: Math.round(totalCost),
      costPerSqFt: costPerSqFt.toFixed(2),
    };
  }, [unit, length, width, height, coveragePct, selectedPreset, panelsPerPack, pricePerPack]);

  const calcProducts = useMemo(() => {
    if (presetId === "slat-wood") {
      return [
        AMAZON_PRODUCTS[1],
        AMAZON_PRODUCTS[0],
        AMAZON_PRODUCTS[4],
      ].filter(Boolean);
    }
    if (presetId === "rect-24x48") {
      return [
        AMAZON_PRODUCTS[2],
        AMAZON_PRODUCTS[3],
        AMAZON_PRODUCTS[7],
      ].filter(Boolean);
    }
    return [
      AMAZON_PRODUCTS[0],
      AMAZON_PRODUCTS[1],
      AMAZON_PRODUCTS[4],
    ].filter(Boolean);
  }, [presetId]);

  return (
    <section id="calculator" className="py-14 sm:py-20 bg-gradient-to-b from-slate-50 to-white">
      <div className="wrap">
        <div className="max-w-3xl mb-10" data-reveal>
          <span className="eyebrow">Interactive Planning Tool</span>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-900">
            Home Office Acoustic Panel & Cost Calculator
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            Enter your office dimensions, target wall coverage, and pack pricing to get an instant panel count,
            pack total, and realistic budget before ordering.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] items-start">
          {/* Controls */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                1. Room Dimensions & Coverage Goal
              </h3>
              <div className="inline-flex rounded-full bg-slate-100 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== "imperial") {
                      setUnit("imperial");
                      setLength(11);
                      setWidth(10);
                      setHeight(8);
                    }
                  }}
                  className={`px-3 py-1 rounded-full transition cursor-pointer ${
                    unit === "imperial" ? "bg-slate-900 text-white" : "text-slate-600"
                  }`}
                >
                  Feet (US)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (unit !== "metric") {
                      setUnit("metric");
                      setLength(3.4);
                      setWidth(3.0);
                      setHeight(2.4);
                    }
                  }}
                  className={`px-3 py-1 rounded-full transition cursor-pointer ${
                    unit === "metric" ? "bg-slate-900 text-white" : "text-slate-600"
                  }`}
                >
                  Meters
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Length ({unit === "imperial" ? "ft" : "m"})
                </span>
                <input
                  type="number"
                  min={4}
                  max={40}
                  step={unit === "imperial" ? 0.5 : 0.1}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value) || 0)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Width ({unit === "imperial" ? "ft" : "m"})
                </span>
                <input
                  type="number"
                  min={4}
                  max={40}
                  step={unit === "imperial" ? 0.5 : 0.1}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value) || 0)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Ceiling ({unit === "imperial" ? "ft" : "m"})
                </span>
                <input
                  type="number"
                  min={2}
                  max={20}
                  step={unit === "imperial" ? 0.5 : 0.1}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value) || 0)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Target Wall Coverage: <strong className="text-teal-700 text-sm">{coveragePct}%</strong>
                </span>
                <span className="text-xs text-slate-500">Net wall area ≈ {results.netWallSqFt} sq ft</span>
              </div>
              <input
                type="range"
                min={10}
                max={45}
                value={coveragePct}
                onChange={(e) => setCoveragePct(Number(e.target.value))}
                className="mt-2 w-full accent-teal-600 cursor-pointer"
              />
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {COVERAGE_GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setCoveragePct(g.pct)}
                    className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                      coveragePct === g.pct
                        ? "border-teal-600 bg-teal-50/70"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <p className="text-xs font-extrabold text-slate-900">{g.label}</p>
                    <p className="mt-0.5 text-[11px] text-slate-600 leading-snug">{g.note}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 pt-6 border-t border-slate-100">
              <h3 className="font-display text-lg font-extrabold text-slate-900 mb-4">
                2. Panel Size & Pack Pricing
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {PANEL_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePresetChange(p.id)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition cursor-pointer ${
                      presetId === p.id
                        ? "border-teal-600 bg-teal-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Panels per Pack
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={48}
                    value={panelsPerPack}
                    onChange={(e) => setPanelsPerPack(Number(e.target.value) || 1)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Price per Pack ($ USD)
                  </span>
                  <input
                    type="number"
                    min={5}
                    max={1000}
                    value={pricePerPack}
                    onChange={(e) => setPricePerPack(Number(e.target.value) || 1)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Results Card */}
          <div className="rounded-3xl bg-[#09131b] text-white p-6 sm:p-8 shadow-xl border border-slate-800">
            <span className="inline-block rounded-full bg-teal-500/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-300">
              Live Acoustic Estimate
            </span>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <p className="text-xs text-slate-400">Panels Needed</p>
                <p className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-teal-300">
                  {results.exactPanels}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Covers ~{results.targetSqFt} sq ft
                </p>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <p className="text-xs text-slate-400">Estimated Total Cost</p>
                <p className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-amber-400">
                  ${results.totalCost}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {results.packsNeeded} {results.packsNeeded === 1 ? "pack" : "packs"} ({results.totalPanelsBought} panels)
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 text-xs text-slate-300 border-t border-white/10 pt-5">
              <div className="flex justify-between">
                <span>Office Floor Footprint</span>
                <strong className="text-white">{results.floorSqFt} sq ft</strong>
              </div>
              <div className="flex justify-between">
                <span>Effective Coverage Cost</span>
                <strong className="text-white">${results.costPerSqFt} / sq ft</strong>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-teal-950/60 border border-teal-700/40 p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
                Recommended Placement Blueprint
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-200 leading-relaxed">
                <li>
                  • <strong>40% Behind Monitor & Desk:</strong> Stops direct vocal bounce before it hits your mic.
                </li>
                <li>
                  • <strong>35% Left & Right First Reflections:</strong> Mount at seated ear/mouth height (36–60 in).
                </li>
                <li>
                  • <strong>25% Back Wall (Camera Backdrop):</strong> Eliminates slap-back echo across the room.
                </li>
              </ul>
            </div>
          </div>
        </div>

        <AmazonAffiliateBox
          variant="showcase"
          sectionTitle="Top-Rated Gear Matching Your Calculation"
          sectionSubtitle="Selected for home office video calls, clean wall mounting, and door-gap sealing."
          products={calcProducts}
        />
      </div>
    </section>
  );
}
