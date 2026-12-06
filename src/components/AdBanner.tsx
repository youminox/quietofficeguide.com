"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT } from "@/lib/client-constants";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdBannerProps {
  slot?: string;
  format?: "auto" | "fluid" | "rectangle" | "vertical" | "horizontal";
  layout?: string;
  className?: string;
}

export default function AdBanner({
  slot = "auto",
  format = "auto",
  layout,
  className = "",
}: AdBannerProps) {
  const pushed = useRef(false);

  useEffect(() => {
    if (pushed.current) return;
    try {
      if (typeof window !== "undefined") {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushed.current = true;
      }
    } catch {
      // AdSense script may not be active in dev
    }
  }, []);

  return (
    <div
      className={`my-6 min-h-[100px] overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50/70 p-2 text-center ${className}`}
      aria-label="Advertisement"
    >
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        Advertisement
      </p>
      <ins
        className="adsbygoogle"
        style={{ display: "block", minHeight: "90px" }}
        data-ad-client={ADSENSE_CLIENT}
        {...(slot !== "auto" ? { "data-ad-slot": slot } : {})}
        data-ad-format={format}
        {...(layout ? { "data-ad-layout": layout } : {})}
        data-full-width-responsive="true"
      />
    </div>
  );
}
