import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { AMAZON_TAG_ES, AMAZON_TAG_US, LEGAL_OWNER, SITE_URL } from "@/lib/client-constants";

export const metadata: Metadata = {
  title: "Amazon Affiliate Disclosure",
  description: `Amazon Associates Affiliate Disclosure for ${LEGAL_OWNER.domain}.`,
  alternates: { canonical: `${SITE_URL}/affiliate-disclosure/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <>
      <Header />
      <main className="pt-[68px] py-12">
        <div className="wrap max-w-3xl">
          <Breadcrumbs items={[{ name: "Amazon Affiliate Disclosure", href: "/affiliate-disclosure/" }]} />
          <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
            Amazon Affiliate Disclosure
          </h1>
          <div className="mt-6 space-y-5 text-slate-700 leading-relaxed text-sm sm:text-base">
            <div className="rounded-2xl border-l-4 border-amber-500 bg-amber-50/70 p-5 font-medium text-slate-900">
              As an Amazon Associate, <strong>{LEGAL_OWNER.domain}</strong> earns from qualifying purchases.
            </div>
            <p>
              <strong>{LEGAL_OWNER.domain}</strong> is owned and operated by <strong>{LEGAL_OWNER.name}</strong>,
              domiciled in <strong>{LEGAL_OWNER.location}</strong> ({LEGAL_OWNER.email}). We participate in the Amazon
              Services LLC Associates Program (tracking ID <code>{AMAZON_TAG_US}</code> for Amazon.com) and the Amazon
              EU Associates Programme (tracking ID <code>{AMAZON_TAG_ES}</code> for Amazon.es).
            </p>
            <p>
              When you click an Amazon product recommendation on our site and complete a purchase, Amazon pays us a
              small referral commission at zero extra cost to you. This support funds our free acoustic calculator,
              testing guides, and site maintenance.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
