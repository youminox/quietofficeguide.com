import Link from "next/link";
import { getCategories } from "@/lib/content";

export default function Header() {
  const cats = getCategories().slice(0, 4);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="wrap flex h-[68px] items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-slate-950">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-700 text-white text-sm font-black">
            QO
          </span>
          <span>
            QuietOffice<span className="text-teal-700">Guide</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-700" aria-label="Primary Navigation">
          <Link href="/#calculator" className="text-teal-700 font-bold hover:text-teal-900">
            Panel Calculator
          </Link>
          {cats.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}/`} className="hover:text-slate-950 transition">
              {c.shortName}
            </Link>
          ))}
          <Link href="/guides/" className="hover:text-slate-950 transition">
            All Guides
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/#calculator"
            className="rounded-full bg-slate-950 px-4 py-2 text-xs font-extrabold text-white hover:bg-teal-700 transition"
          >
            Calculate Panels
          </Link>
        </div>
      </div>
    </header>
  );
}
