import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_URL } from "@/lib/client-constants";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service for ${LEGAL_OWNER.domain}, operated by ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/terms-of-service/` },
};

export default function TermsOfServicePage() {
  return (
    <>
      <Header />
      <main className="pt-[68px] py-12">
        <div className="wrap max-w-3xl">
          <Breadcrumbs items={[{ name: "Terms of Service", href: "/terms-of-service/" }]} />
          <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
            Terms of Service
          </h1>
          <div className="mt-6 space-y-5 text-slate-700 leading-relaxed text-sm sm:text-base">
            <p>
              By accessing <strong>{LEGAL_OWNER.domain}</strong>, operated by <strong>{LEGAL_OWNER.name}</strong>{" "}
              ({LEGAL_OWNER.location}), you agree to these Terms of Service.
            </p>
            <h2 className="font-display text-xl font-bold text-slate-950 pt-2">1. Informational Purpose</h2>
            <p>
              All calculators, acoustic panel estimates, room-treatment guides, and product comparisons on{" "}
              {LEGAL_OWNER.domain} are provided for general informational purposes. Actual acoustic results depend on
              wall construction, ceiling height, furnishings, and installation quality.
            </p>
            <h2 className="font-display text-xl font-bold text-slate-950 pt-2">2. Third-Party Retailers</h2>
            <p>
              Prices, stock availability, and specifications of products linked on Amazon.com or Amazon.es are subject
              to change by the respective sellers and Amazon. Always verify final product dimensions and return
              policies on Amazon prior to purchase.
            </p>
            <h2 className="font-display text-xl font-bold text-slate-950 pt-2">3. Intellectual Property</h2>
            <p>
              All original articles, calculator logic, and visual assets published on {LEGAL_OWNER.domain} belong to{" "}
              {LEGAL_OWNER.name}. Contact{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="text-teal-700 underline">
                {LEGAL_OWNER.email}
              </a>{" "}
              for permissions.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
