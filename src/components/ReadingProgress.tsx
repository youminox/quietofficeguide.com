"use client";

import { useEffect, useState } from "react";

export default function ReadingProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0) setPct(Math.min(100, Math.max(0, (window.scrollY / h) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="fixed left-0 top-0 z-50 h-1 bg-gradient-to-r from-teal-600 via-teal-400 to-amber-400 transition-[width] duration-75"
      style={{ width: `${pct}%` }}
      aria-hidden="true"
    />
  );
}
