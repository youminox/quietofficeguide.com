import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_URL } from "@/lib/client-constants";

export const metadata: Metadata = {
  title: "Legal Notice & Contact",
  description: `Legal ownership and contact information for ${LEGAL_OWNER.domain}.`,
  alternates: { canonical: `${SITE_URL}/legal-notice/` },
};

export default function LegalNoticePage() {
  return (
    <>
      <Header />
      <main className="pt-[68px] py-12">
        <div className="wrap max-w-3xl">
          <Breadcrumbs items={[{ name: "Legal Notice & Contact", href: "/legal-notice/" }]} />
          <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
            Legal Notice & Contact
          </h1>
          <div className="mt-6 space-y-5 text-slate-700 leading-relaxed text-sm sm:text-base">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-2">
              <p>
                <strong>Website Domain:</strong> {LEGAL_OWNER.domain}
              </p>
              <p>
                <strong>Owner & Operator:</strong> {LEGAL_OWNER.name}
              </p>
              <p>
                <strong>Domicile:</strong> {LEGAL_OWNER.location}
              </p>
              <p>
                <strong>Contact Email:</strong>{" "}
                <a href={`mailto:${LEGAL_OWNER.email}`} className="text-teal-700 font-semibold underline">
                  {LEGAL_OWNER.email}
                </a>
              </p>
            </div>
            <p>
              For editorial corrections, partnership inquiries, legal notices, or privacy requests regarding{" "}
              {LEGAL_OWNER.domain}, please reach out directly via email to {LEGAL_OWNER.email}.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
