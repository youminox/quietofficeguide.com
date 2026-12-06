import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import { getProductsForArticle } from "@/lib/amazon";
import { SITE_URL } from "@/lib/client-constants";
import { getArticlesByCluster, getCategories, getCategory } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getCategories().map((c) => ({ cluster: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster } = await params;
  const cat = getCategory(cluster);
  if (!cat) return {};
  return {
    title: cat.name,
    description: cat.description,
    alternates: { canonical: `${SITE_URL}/category/${cat.slug}/` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster } = await params;
  const cat = getCategory(cluster);
  if (!cat) notFound();

  const articles = getArticlesByCluster(cat.slug);
  const transactional = articles.filter((a) => a.type === "transactional");
  const informational = articles.filter((a) => a.type === "informational");
  const products = getProductsForArticle(undefined, cat.slug, 3);

  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="bg-slate-50 border-b border-slate-200 py-12">
          <div className="wrap">
            <Breadcrumbs items={[{ name: cat.name, href: `/category/${cat.slug}/` }]} />
            <span className="mt-5 inline-block text-xs font-extrabold uppercase tracking-wider text-teal-700">
              {cat.badge}
            </span>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
              {cat.name}
            </h1>
            <p className="mt-3 max-w-2xl text-slate-600">{cat.description}</p>
          </div>
        </section>

        <div className="wrap py-12 space-y-12">
          <AmazonAffiliateBox
            variant="showcase"
            sectionTitle={`Top Amazon Gear for ${cat.shortName}`}
            products={products}
          />

          {transactional.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-extrabold text-slate-950 mb-5">
                Buyer&apos;s Guides & Gear Comparisons ({transactional.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {transactional.map((a) => (
                  <Link
                    key={a.slug}
                    href={`/${a.slug}/`}
                    className="rounded-2xl border border-amber-200 bg-amber-50/30 p-5 hover:border-amber-400 transition"
                  >
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                      Buyer&apos;s Guide
                    </span>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-950">
                      {a.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">{a.metaDescription}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {informational.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-extrabold text-slate-950 mb-5">
                How-To Guides & Troubleshooting ({informational.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {informational.map((a) => (
                  <Link
                    key={a.slug}
                    href={`/${a.slug}/`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-500 transition"
                  >
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">
                      Acoustic Guide
                    </span>
                    <h3 className="mt-1 font-display text-base font-bold text-slate-950">
                      {a.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">{a.metaDescription}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {articles.length === 0 && (
            <p className="text-slate-600">Guides for this cluster are currently being published.</p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
