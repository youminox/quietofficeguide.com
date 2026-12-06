"use client";

import { useEffect, useState } from "react";
import { buildAmazonUrl, detectUserAmazonRegion, getAmazonProductById, type AmazonStoreRegion } from "@/lib/amazon";
import type { ComparisonRow } from "@/lib/content";

export default function TransactionalComparison({ rows }: { rows: ComparisonRow[] }) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if (!rows || rows.length === 0) return null;

  return (
    <section className="my-8 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <p className="eyebrow">Side-by-Side Comparison</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold text-slate-950">
            Top Contenders at a Glance
          </h2>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600">
          <span>Amazon Store:</span>
          <button
            type="button"
            onClick={() => setRegion("US")}
            className={`px-2 py-0.5 rounded-full cursor-pointer ${region === "US" ? "bg-amber-400 text-slate-950 font-extrabold" : ""}`}
          >
            US
          </button>
          <button
            type="button"
            onClick={() => setRegion("ES")}
            className={`px-2 py-0.5 rounded-full cursor-pointer ${region === "ES" ? "bg-amber-400 text-slate-950 font-extrabold" : ""}`}
          >
            ES
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-sm border-collapse">
          <thead className="bg-[#09131b] text-white">
            <tr>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">Option</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">Best For</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">Material / Type</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">Key Spec</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider">Tier</th>
              <th className="px-4 py-3 text-xs font-bold uppercase tracking-wider text-right">Amazon</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.map((r, i) => {
              const prod = getAmazonProductById(r.amazonProductId);
              const url = prod
                ? buildAmazonUrl(prod, region)
                : region === "ES"
                  ? `https://www.amazon.es/s?k=${encodeURIComponent(r.product)}&tag=quietofficeguide.com-21`
                  : `https://www.amazon.com/s?k=${encodeURIComponent(r.product)}&tag=quietofficeguide.com-20`;
              return (
                <tr key={i} className={i % 2 === 1 ? "bg-slate-50/80" : "bg-white"}>
                  <td className="px-4 py-3.5 font-bold text-slate-950">{r.product}</td>
                  <td className="px-4 py-3.5 text-slate-700">{r.bestFor}</td>
                  <td className="px-4 py-3.5 text-slate-700">{r.materialOrType}</td>
                  <td className="px-4 py-3.5 font-semibold text-teal-800">{r.ratingOrSpec}</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700">
                      {r.priceTier}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <a
                      href={url}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="inline-flex items-center rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 transition whitespace-nowrap"
                    >
                      Check Price ↗
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
