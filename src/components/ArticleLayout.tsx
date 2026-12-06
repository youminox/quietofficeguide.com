import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import ArticleBody from "@/components/ArticleBody";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import TransactionalComparison from "@/components/TransactionalComparison";
import AdBanner from "@/components/AdBanner";
import ReadingProgress from "@/components/ReadingProgress";
import OpenChatButton from "@/components/OpenChatButton";
import { getProductsForArticle } from "@/lib/amazon";
import { SITE_URL, SITE_NAME } from "@/lib/client-constants";
import { getArticleBySlug, getCategory, stripMd, type ArticleData } from "@/lib/content";

function fmtDate(d: string): string {
  try {
    return new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return d;
  }
}

export default function ArticleLayout({ article }: { article: ArticleData }) {
  const cat = getCategory(article.cluster);
  const canonicalUrl = `${SITE_URL}/${article.slug}/`;
  const imageUrl = `${SITE_URL}${article.image.src}`;
  const products = getProductsForArticle(article.amazonProductIds, article.cluster, 3);
  const parentTransactional =
    article.type === "informational" && article.targetTransactionalSlug
      ? getArticleBySlug(article.targetTransactionalSlug)
      : undefined;
  const relatedArticles = (article.relatedSlugs || [])
    .map((s) => getArticleBySlug(s))
    .filter((a): a is ArticleData => Boolean(a && a.slug !== article.slug))
    .slice(0, 3);

  const crumbs = [
    ...(cat ? [{ name: cat.name, href: `/category/${cat.slug}/` }] : []),
    { name: article.title, href: `/${article.slug}/` },
  ];

  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${canonicalUrl}#article`,
      headline: article.title,
      description: article.metaDescription,
      image: imageUrl,
      inLanguage: "en-US",
      datePublished: article.datePublished,
      dateModified: article.dateModified,
      author: { "@type": "Person", name: "QuietOfficeGuide Editorial Team" },
      publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      mainEntityOfPage: canonicalUrl,
    },
  ];

  if (article.faqs && article.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      mainEntity: article.faqs.map((f) => ({
        "@type": "Question",
        name: stripMd(f.q),
        acceptedAnswer: { "@type": "Answer", text: stripMd(f.a) },
      })),
    });
  }

  if (article.type === "transactional" && article.comparisonTable?.length) {
    graph.push({
      "@type": "ItemList",
      "@id": `${canonicalUrl}#products`,
      name: article.title,
      itemListElement: article.comparisonTable.map((row, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Product",
          name: row.product,
          description: `${row.bestFor} · ${row.materialOrType} · ${row.ratingOrSpec}`,
        },
      })),
    });
  }

  const midPoint = Math.max(2, Math.floor(article.blocks.length / 2));
  const firstHalf = article.blocks.slice(0, midPoint);
  const secondHalf = article.blocks.slice(midPoint);

  return (
    <>
      <ReadingProgress />
      <Header />
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />
      <main className="pt-[68px]">
        <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white border-b border-slate-100">
          <div className="wrap pb-10 pt-8 sm:pt-10">
            <Breadcrumbs items={crumbs} />

            <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1.15fr_0.95fr]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {cat && (
                    <Link
                      href={`/category/${cat.slug}/`}
                      className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-teal-800 hover:bg-teal-100 transition"
                    >
                      {cat.shortName}
                    </Link>
                  )}
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${
                      article.type === "transactional"
                        ? "bg-amber-100 text-amber-900 border border-amber-300"
                        : "bg-slate-100 text-slate-700 border border-slate-200"
                    }`}
                  >
                    {article.type === "transactional" ? "Buyer's Guide & Top Picks" : "How-To & Acoustics Guide"}
                  </span>
                </div>

                <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.08] text-slate-950">
                  {article.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-500">
                  <span>Updated {fmtDate(article.dateModified)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingMinutes} min read</span>
                  <span aria-hidden="true">·</span>
                  <span>US Home Office Standard</span>
                </div>

                <div className="mt-6 rounded-2xl border-l-4 border-teal-600 bg-white p-5 shadow-sm border border-slate-200/80">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700">
                    Quick Answer
                  </p>
                  <p className="mt-1.5 text-sm sm:text-base leading-relaxed text-slate-800">
                    {stripMd(article.quickAnswer)}
                  </p>
                </div>
              </div>

              <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-lg">
                <Image
                  src={article.image.src}
                  alt={article.image.alt}
                  width={article.image.width || 800}
                  height={article.image.height || 450}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="wrap py-10 grid gap-10 lg:grid-cols-[1fr_320px] items-start">
          <article className="min-w-0">
            {article.type === "transactional" && article.verdict && (
              <section className="mb-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border-2 border-teal-600 bg-teal-50/40 p-5">
                  <span className="inline-block rounded-full bg-teal-700 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-white">
                    Overall Top Pick
                  </span>
                  <h2 className="mt-2 font-display text-lg font-extrabold text-slate-950">
                    {article.verdict.topPickTitle}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                    {article.verdict.topPickReason}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-300 bg-amber-50/50 p-5">
                  <span className="inline-block rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-slate-950">
                    Best Value Pick
                  </span>
                  <h2 className="mt-2 font-display text-lg font-extrabold text-slate-950">
                    {article.verdict.budgetPickTitle}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                    {article.verdict.budgetPickReason}
                  </p>
                </div>
              </section>
            )}

            {article.type === "transactional" && article.comparisonTable && (
              <TransactionalComparison rows={article.comparisonTable} />
            )}

            <ArticleBody blocks={firstHalf} />

            <AmazonAffiliateBox
              variant="inline"
              products={products}
            />

            <AdBanner format="horizontal" />

            <ArticleBody blocks={secondHalf} />

            {article.type === "transactional" && article.prosCons && (
              <section className="my-8 grid gap-5 sm:grid-cols-2">
                <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-5">
                  <h3 className="font-display text-base font-extrabold text-teal-900 mb-3">
                    Key Advantages
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {article.prosCons.pros.map((p, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-teal-700 font-bold">+</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
                  <h3 className="font-display text-base font-extrabold text-rose-900 mb-3">
                    Limitations to Watch
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {article.prosCons.cons.map((c, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-rose-700 font-bold">−</span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {article.type === "transactional" && article.buyersChecklist?.length ? (
              <section className="my-8 rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <h2 className="font-display text-xl font-extrabold text-slate-950 mb-3">
                  Quick Buyer&apos;s Checklist Before You Order
                </h2>
                <ul className="space-y-2 text-sm text-slate-700">
                  {article.buyersChecklist.map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-teal-700 font-bold">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <AmazonAffiliateBox
              variant="showcase"
              sectionTitle={
                article.type === "transactional"
                  ? "Compare & Buy Top Recommended Options on Amazon"
                  : "Recommended Acoustic Gear for This Setup"
              }
              sectionSubtitle="Links automatically route to Amazon.com (US) or Amazon.es (Spain) with verified affiliate tracking."
              products={products}
            />

            {parentTransactional && (
              <div className="my-8 rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50 to-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700">
                    Ready to Choose Gear?
                  </p>
                  <p className="mt-1 font-display text-lg font-extrabold text-slate-950">
                    {parentTransactional.title}
                  </p>
                </div>
                <Link
                  href={`/${parentTransactional.slug}/`}
                  className="btn btn-primary shrink-0 !py-2.5 !px-5 text-xs"
                >
                  Compare Top Picks →
                </Link>
              </div>
            )}

            {article.faqs && article.faqs.length > 0 && (
              <section className="mt-10 pt-8 border-t border-slate-200">
                <h2 className="font-display text-2xl font-extrabold text-slate-950 mb-5">
                  Frequently Asked Questions
                </h2>
                <div className="space-y-3">
                  {article.faqs.map((faq, i) => (
                    <details
                      key={i}
                      className="group rounded-2xl border border-slate-200 bg-white p-5 open:border-teal-600/40 open:bg-slate-50/50"
                    >
                      <summary className="cursor-pointer font-display text-base font-bold text-slate-900 list-none flex items-center justify-between gap-4">
                        <span>{faq.q}</span>
                        <span className="text-teal-700 text-lg font-bold group-open:rotate-45 transition">+</span>
                      </summary>
                      <p className="mt-3 text-sm text-slate-700 leading-relaxed">{faq.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {relatedArticles.length > 0 && (
              <section className="mt-12 pt-8 border-t border-slate-200">
                <h2 className="font-display text-xl font-extrabold text-slate-950 mb-4">
                  Related Guides in {cat?.shortName || "This Cluster"}
                </h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {relatedArticles.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={`/${rel.slug}/`}
                      className="group rounded-2xl border border-slate-200 bg-white p-4 hover:border-teal-600/50 hover:shadow-sm transition"
                    >
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">
                        {rel.type === "transactional" ? "Buyer's Guide" : "Guide"}
                      </p>
                      <h3 className="mt-1 font-display text-sm font-bold text-slate-900 group-hover:text-teal-700 line-clamp-2">
                        {rel.title}
                      </h3>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>

          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-2xl bg-[#09131b] text-white p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-teal-300">
                Free Room Estimator
              </p>
              <h3 className="mt-1 font-display text-lg font-extrabold">
                How Many Panels Do You Need?
              </h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                Calculate exact wall square footage, pack count, and total cost for your office dimensions.
              </p>
              <Link
                href="/#calculator"
                className="mt-4 flex w-full items-center justify-center rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-teal-400 transition"
              >
                Open Panel Calculator
              </Link>
              <div className="mt-2.5">
                <OpenChatButton
                  label="Ask AI Acoustic Advisor"
                  className="flex w-full items-center justify-center rounded-xl border border-white/20 px-4 py-2 text-xs font-bold text-white hover:bg-white/10 transition cursor-pointer"
                />
              </div>
            </div>

            <AmazonAffiliateBox
              variant="sidebar"
              sectionTitle="Matched Amazon Gear"
              products={products}
            />

            <AdBanner format="rectangle" />
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
