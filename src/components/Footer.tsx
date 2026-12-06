import Link from "next/link";
import { getCategories } from "@/lib/content";
import { LEGAL_OWNER } from "@/lib/client-constants";

export default function Footer() {
  const cats = getCategories();

  return (
    <footer className="border-t border-slate-200 bg-[#09131b] text-slate-300 pt-14 pb-10">
      <div className="wrap">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="font-display text-xl font-extrabold text-white">
              QuietOffice<span className="text-teal-400">Guide</span>
            </Link>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed max-w-sm">
              Independent home-office acoustics guide for US remote workers. Practical room echo math,
              door sound-sealing tutorials, and vetted Amazon hardware comparisons.
            </p>
            <p className="mt-4 text-xs text-slate-500">
              As an Amazon Associate, {LEGAL_OWNER.domain} earns from qualifying purchases.
            </p>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">Acoustic Clusters</p>
            <ul className="space-y-2 text-xs">
              {cats.slice(0, 4).map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}/`} className="hover:text-teal-300 transition">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">More Topics</p>
            <ul className="space-y-2 text-xs">
              {cats.slice(4).map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}/`} className="hover:text-teal-300 transition">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-white mb-3">Legal & Contact</p>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/privacy-policy/" className="hover:text-teal-300 transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service/" className="hover:text-teal-300 transition">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure/" className="hover:text-teal-300 transition">
                  Amazon Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/legal-notice/" className="hover:text-teal-300 transition">
                  Legal Notice & Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            © {new Date().getFullYear()} {LEGAL_OWNER.domain} · Operated by {LEGAL_OWNER.name} ({LEGAL_OWNER.location})
          </p>
          <p>Contact: {LEGAL_OWNER.email}</p>
        </div>
      </div>
    </footer>
  );
}
