"use client";

import { useEffect, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  AmazonProduct,
  AmazonStoreRegion,
  buildAmazonUrl,
  detectUserAmazonRegion,
} from "@/lib/amazon";

interface AmazonAffiliateBoxProps {
  variant: "inline" | "showcase" | "sidebar";
  sectionTitle?: string;
  sectionSubtitle?: string;
  products: AmazonProduct[];
}

function CategoryBadgeIcon({ category }: { category: string }) {
  if (category === "door-seals") {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-700 border border-amber-300/60">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="6" y="2" width="12" height="20" rx="1.5" />
          <circle cx="15" cy="12" r="1" fill="currentColor" />
          <path d="M4 22h16" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  if (category === "microphones") {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-800 border border-teal-300/60">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="9" y="2" width="6" height="11" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0" strokeLinecap="round" />
          <path d="M12 17v5M8 22h8" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-teal-300 border border-teal-500/40">
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    </div>
  );
}

export default function AmazonAffiliateBox({
  variant,
  sectionTitle = "Recommended Gear on Amazon",
  sectionSubtitle = "Matched to your room's acoustic issue. Automatically routes to Amazon US or Amazon Spain.",
  products,
}: AmazonAffiliateBoxProps) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if (!products.length) return null;
  const primary = products[0];
  const storeLabel = region === "ES" ? "Amazon.es" : "Amazon.com";

  const RegionToggle = (
    <div className="inline-flex items-center gap-1 rounded-full bg-white/95 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
      <span>Store:</span>
      <button
        type="button"
        onClick={() => setRegion("US")}
        className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
          region === "US" ? "bg-amber-400 text-slate-950 font-extrabold" : "hover:text-slate-950"
        }`}
        title={`Amazon US (${AMAZON_TAG_US})`}
      >
        US
      </button>
      <button
        type="button"
        onClick={() => setRegion("ES")}
        className={`px-2 py-0.5 rounded-full transition cursor-pointer ${
          region === "ES" ? "bg-amber-400 text-slate-950 font-extrabold" : "hover:text-slate-950"
        }`}
        title={`Amazon Spain (${AMAZON_TAG_ES})`}
      >
        ES
      </button>
    </div>
  );

  if (variant === "inline") {
    const url = buildAmazonUrl(primary, region);
    return (
      <aside
        aria-label="Recommended Amazon Gear"
        className="my-8 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-[#fffdf8] via-[#fef9ed] to-[#fdf3dc] p-5 sm:p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-950 border border-amber-400/50">
            {primary.badge}
          </span>
          {RegionToggle}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <CategoryBadgeIcon category={primary.category} />
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-lg font-extrabold text-slate-900 leading-snug">
              {primary.title}
            </h3>
            <p className="mt-1 text-sm text-slate-600 leading-relaxed">{primary.subtitle}</p>
            <ul className="mt-2.5 grid gap-1 sm:grid-cols-2 text-xs text-slate-700">
              {primary.features.slice(0, 2).map((f, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-teal-700 font-bold">✓</span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <a
            href={url}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="btn btn-amber shrink-0 !rounded-xl !px-5 !py-3 text-sm font-extrabold whitespace-nowrap"
          >
            {primary.ctaLabel} ({storeLabel}) ↗
          </a>
        </div>
        <p className="mt-3 text-[11px] text-slate-500">
          Affiliate disclosure: As an Amazon Associate, QuietOfficeGuide.com earns from qualifying purchases.
        </p>
      </aside>
    );
  }

  if (variant === "sidebar") {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <p className="text-xs font-extrabold uppercase tracking-wider text-teal-700">{sectionTitle}</p>
          {RegionToggle}
        </div>
        <div className="space-y-4">
          {products.slice(0, 2).map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                {p.badge}
              </span>
              <h4 className="mt-1.5 font-display text-sm font-bold text-slate-900 leading-snug">
                {p.title}
              </h4>
              <p className="mt-1 text-xs text-slate-600 line-clamp-2">{p.subtitle}</p>
              <a
                href={buildAmazonUrl(p, region)}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="mt-3 flex w-full items-center justify-center rounded-lg bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition"
              >
                {p.ctaLabel} ({storeLabel}) ↗
              </a>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="my-10 rounded-3xl border border-slate-200 bg-slate-50/80 p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <p className="eyebrow">Amazon Gear Picks</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-900">{sectionTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">{sectionSubtitle}</p>
        </div>
        {RegionToggle}
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {products.slice(0, 3).map((p) => (
          <div
            key={p.id}
            className="spot flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <CategoryBadgeIcon category={p.category} />
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-extrabold text-amber-900">
                  {p.badge}
                </span>
              </div>
              <h3 className="mt-4 font-display text-base font-extrabold text-slate-900 leading-snug">
                {p.title}
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{p.subtitle}</p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                {p.features.slice(0, 3).map((f, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-teal-700 font-bold">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href={buildAmazonUrl(p, region)}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="mt-5 flex w-full items-center justify-center rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition"
            >
              {p.ctaLabel} on {storeLabel} ↗
            </a>
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-[11px] text-slate-500">
        As an Amazon Associate, QuietOfficeGuide.com earns from qualifying purchases.
      </p>
    </section>
  );
}
