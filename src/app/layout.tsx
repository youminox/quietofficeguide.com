import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import ClientEffects from "@/components/ClientEffects";
import ChatWidget from "@/components/ChatWidget";
import { SITE_NAME, SITE_URL } from "@/lib/client-constants";

const inter = localFont({
  src: "../fonts/Inter-Variable-latin.woff2",
  variable: "--font-inter",
  display: "swap",
});

const outfit = localFont({
  src: "../fonts/Outfit-Variable-latin.woff2",
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "QuietOfficeGuide.com — Home Office Acoustic Panel Calculator & Echo Guides",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Calculate how many acoustic panels your home office needs, estimate pack costs, stop Zoom call echo, and seal door noise leaks with US remote-work acoustic guides.",
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    url: `${SITE_URL}/`,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${inter.variable} ${outfit.variable}`}>
      <body className="antialiased">
        <SmoothScroll />
        {children}
        <ClientEffects />
        <ChatWidget />
      </body>
    </html>
  );
}
