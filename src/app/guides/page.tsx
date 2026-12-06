import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_URL } from "@/lib/client-constants";
import { getAllArticles, getCategories } from "@/lib/content";

export const metadata: Metadata = {
  title: "All Home Office Acoustic Guides & Buyer's Comparisons",
  description:
    "Complete directory of acoustic panel guides, door sealing tutorials, microphone comparisons, and room echo math on QuietOfficeGuide.com.",
  alternates: { canonical: `${SITE_URL}/guides/` },
};

export default function GuidesDirectoryPage() {
  const articles = getAllArticles();
  const categories = getCategories();

  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="bg-slate-50 border-b border-slate-200 py-12">
          <div className="wrap">
            <Breadcrumbs items={[{ name: "All Guides", href: "/guides/" }]} />
            <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
              All Home Office Acoustic Guides ({articles.length})
            </h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Browse all published tutorials, acoustic math breakdowns, and Amazon product comparisons organized by topic.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}/`}
                  className="rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-600 hover:text-teal-700"
                >
                  {c.shortName}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <div className="wrap py-12">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <Link
                key={a.slug}
                href={`/${a.slug}/`}
                className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-600/50 hover:shadow-sm transition"
              >
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                    a.type === "transactional"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-teal-50 text-teal-800"
                  }`}
                >
                  {a.type === "transactional" ? "Buyer's Guide" : "How-To Guide"}
                </span>
                <h2 className="mt-2 font-display text-base font-bold text-slate-950 line-clamp-2">
                  {a.title}
                </h2>
                <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">{a.metaDescription}</p>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
