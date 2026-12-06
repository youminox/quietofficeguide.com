import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="pt-[68px] py-24">
        <div className="wrap text-center max-w-xl">
          <p className="eyebrow">404 · Page Not Found</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold text-slate-950">
            We couldn&apos;t find that acoustic guide.
          </h1>
          <p className="mt-4 text-slate-600">
            Use our Acoustic Panel & Cost Calculator or browse our full directory of home office sound guides.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/#calculator" className="btn btn-primary text-sm">
              Open Calculator
            </Link>
            <Link href="/guides/" className="btn border border-slate-300 text-slate-800 text-sm">
              Browse Guides
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
