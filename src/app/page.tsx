import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AcousticCalculator from "@/components/AcousticCalculator";
import AdBanner from "@/components/AdBanner";
import OpenChatButton from "@/components/OpenChatButton";
import { JsonLd } from "@/components/Breadcrumbs";
import { SITE_URL, SITE_NAME } from "@/lib/client-constants";
import { getAllArticles, getCategories } from "@/lib/content";

export const metadata: Metadata = {
  title: "QuietOfficeGuide.com — Acoustic Panel Calculator, Door Seals & Echo Guides",
  description:
    "Free home office acoustic panel & cost calculator for US remote workers. Fix Zoom video-call echo, seal interior door gaps, and compare panels and dynamic mics.",
  alternates: { canonical: `${SITE_URL}/` },
};

const HOME_FAQS = [
  {
    q: "How many acoustic panels do I need for a home office?",
    a: "Most 10x12 ft US spare-bedroom offices need 15% to 25% net wall coverage for clear video calls—typically 35 to 65 sq ft of acoustic treatment, or 3 to 5 packs of 12x12-inch felt tiles.",
  },
  {
    q: "Where should I place acoustic panels for Zoom and Teams calls?",
    a: "Prioritize three zones: directly behind your monitor to catch direct speech, the left and right side walls at seated ear height (first reflection points), and the wall behind your chair to stop slap-back echo.",
  },
  {
    q: "Why does so much household noise come through my office door?",
    a: "Airborne speech travels effortlessly through the 1/2-inch under-door gap and loose perimeter jambs. A heavy-duty silicone door sweep plus EPDM frame weatherstripping blocks the fastest flanking path before you spend money on wall panels.",
  },
  {
    q: "Are felt acoustic panels or foam panels better for remote work?",
    a: "High-density PET felt panels (NRC 0.80–0.90) and 2-inch fabric-wrapped fiberglass panels outperform thin 1-inch polyurethane foam in vocal frequencies, do not crumble over time, and look cleaner on webcam.",
  },
];

export default function HomePage() {
  const categories = getCategories();
  const articles = getAllArticles();
  const featured = articles.slice(0, 6);

  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: "en-US",
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#calculator`,
        name: "Home Office Acoustic Panel & Cost Calculator",
        url: `${SITE_URL}/#calculator`,
        applicationCategory: "UtilityApplication",
        operatingSystem: "All",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: HOME_FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <>
      <Header />
      <JsonLd data={schemaGraph} />
      <main className="pt-[68px]">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-[#09131b] text-white py-16 sm:py-24">
          <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />

          <div className="wrap relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-teal-300">
                US Remote Work Acoustic Guide
              </span>
              <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.06] tracking-tight">
                Stop Video Call Echo.{" "}
                <span className="text-teal-400">Seal Door Noise.</span>{" "}
                Size Your Panels Right.
              </h1>
              <p className="mt-5 max-w-2xl text-base sm:text-lg text-slate-300 leading-relaxed">
                Calculate exactly how many acoustic panels your home office needs and what they will cost—then
                compare felt tiles, wood slat panels, under-door sweeps, and dynamic microphones tested for
                real remote-work rooms.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a href="#calculator" className="btn btn-amber text-sm font-extrabold" data-magnetic>
                  Launch Panel Calculator
                </a>
                <OpenChatButton
                  label="Ask Acoustic AI Advisor"
                  className="btn border border-white/25 bg-white/5 text-white hover:bg-white/10 text-sm"
                />
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 max-w-lg border-t border-white/10 pt-6">
                <div>
                  <p className="font-display text-2xl font-extrabold text-teal-300">15–35%</p>
                  <p className="text-xs text-slate-400">Target wall coverage</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-amber-400">NRC 0.85+</p>
                  <p className="text-xs text-slate-400">Vocal echo absorption</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-white">10 Min</p>
                  <p className="text-xs text-slate-400">Door gap sealing</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur-md animate-float-slow">
              <p className="text-xs font-extrabold uppercase tracking-wider text-teal-300">
                3-Step Room Fix Blueprint
              </p>
              <ol className="mt-4 space-y-4">
                <li className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-500 text-xs font-black text-slate-950">
                    1
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">Seal the Door Perimeter & Sweep</p>
                    <p className="text-xs text-slate-300">
                      Block hallway speech and kitchen clatter before buying wall treatment.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400 text-xs font-black text-slate-950">
                    2
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">Treat First Reflection Points</p>
                    <p className="text-xs text-slate-300">
                      Use our calculator below to size PET felt or 2-inch panels for your room.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-xs font-black text-slate-950">
                    3
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">Position a Dynamic Cardioid Mic</p>
                    <p className="text-xs text-slate-300">
                      Move the mic within 5 inches of your mouth to reject leftover room reverb.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Flagship Tool */}
        <AcousticCalculator />

        <div className="wrap">
          <AdBanner format="horizontal" />
        </div>

        {/* 8 Semantic Clusters */}
        <section className="py-14 bg-white">
          <div className="wrap">
            <div className="max-w-2xl mb-10" data-reveal>
              <span className="eyebrow">Explore by Acoustic Topic</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-slate-950">
                8 Specialized Home Office Acoustic Silos
              </h2>
              <p className="mt-2 text-slate-600">
                Browse practical troubleshooting guides, room math breakdowns, and vetted gear comparisons.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}/`}
                  className="spot group rounded-2xl border border-slate-200 bg-white p-5 hover:border-teal-600/50 hover:shadow-md transition"
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700">
                    {cat.badge}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-extrabold text-slate-950 group-hover:text-teal-700">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{cat.description}</p>
                  <span className="mt-4 inline-flex items-center text-xs font-bold text-teal-700">
                    Browse Guides →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Articles */}
        {featured.length > 0 && (
          <section className="py-14 bg-slate-50 border-t border-slate-200/70">
            <div className="wrap">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                  <span className="eyebrow">Latest Published Guides</span>
                  <h2 className="mt-1 font-display text-3xl font-extrabold text-slate-950">
                    Featured Acoustic Guides & Comparisons
                  </h2>
                </div>
                <Link href="/guides/" className="text-sm font-bold text-teal-700 hover:underline">
                  View All Guides ({articles.length}) →
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((art) => (
                  <Link
                    key={art.slug}
                    href={`/${art.slug}/`}
                    className="group rounded-2xl border border-slate-200 bg-white p-5 hover:shadow-md transition"
                  >
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
                      {art.type === "transactional" ? "Buyer's Guide" : "How-To Guide"}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-bold text-slate-950 group-hover:text-teal-700 line-clamp-2">
                      {art.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 line-clamp-2">{art.metaDescription}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Home FAQs */}
        <section className="py-14 bg-white border-t border-slate-100">
          <div className="wrap max-w-4xl">
            <h2 className="font-display text-3xl font-extrabold text-slate-950 mb-6">
              Home Office Acoustics FAQ
            </h2>
            <div className="space-y-3">
              {HOME_FAQS.map((f, idx) => (
                <details
                  key={idx}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 open:border-teal-600/40"
                >
                  <summary className="cursor-pointer font-display text-base font-bold text-slate-900 list-none flex items-center justify-between gap-4">
                    <span>{f.q}</span>
                    <span className="text-teal-700 font-bold group-open:rotate-45 transition">+</span>
                  </summary>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
