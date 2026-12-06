import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_OWNER, SITE_URL } from "@/lib/client-constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${LEGAL_OWNER.domain}, operated by ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />
      <main className="pt-[68px] py-12">
        <div className="wrap max-w-3xl">
          <Breadcrumbs items={[{ name: "Privacy Policy", href: "/privacy-policy/" }]} />
          <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-slate-950">
            Privacy Policy
          </h1>
          <div className="mt-6 space-y-5 text-slate-700 leading-relaxed text-sm sm:text-base">
            <p>
              This Privacy Policy describes how <strong>{LEGAL_OWNER.domain}</strong>, owned and operated by{" "}
              <strong>{LEGAL_OWNER.name}</strong>, domiciled in <strong>{LEGAL_OWNER.location}</strong> (contact:{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="text-teal-700 underline">
                {LEGAL_OWNER.email}
              </a>
              ), collects, uses, and protects information when you visit our website.
            </p>
            <h2 className="font-display text-xl font-bold text-slate-950 pt-2">1. Information We Collect</h2>
            <p>
              Our Acoustic Panel & Cost Calculator runs locally in your browser without storing personal room
              measurements on our servers. If you use our online AI Acoustic Advisor chat, we store your session
              identifier, chat messages, and clicked links to provide support and improve response quality.
            </p>
            <h2 className="font-display text-xl font-bold text-slate-950 pt-2">2. Cookies & Advertising</h2>
            <p>
              {LEGAL_OWNER.domain} uses Google AdSense and standard analytics cookies to serve relevant advertising
              and measure traffic. Third-party vendors, including Google, use cookies to serve ads based on a
              user&apos;s prior visits. You may opt out of personalized advertising by visiting Google Ads Settings.
            </p>
            <h2 className="font-display text-xl font-bold text-slate-950 pt-2">3. Affiliate Links</h2>
            <p>
              Outbound links to Amazon.com and Amazon.es include our Amazon Associates tracking identifiers. Amazon
              may place cookies to track qualifying referrals according to Amazon&apos;s own Privacy Notice.
            </p>
            <h2 className="font-display text-xl font-bold text-slate-950 pt-2">4. Contact & Data Requests</h2>
            <p>
              For any privacy inquiry or data deletion request, contact {LEGAL_OWNER.name} at{" "}
              <a href={`mailto:${LEGAL_OWNER.email}`} className="text-teal-700 underline">
                {LEGAL_OWNER.email}
              </a>
              .
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
