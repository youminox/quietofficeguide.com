import Link from "next/link";
import type { ArticleBlock } from "@/lib/content";

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function renderInline(text: string) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (href.startsWith("/")) {
        return (
          <Link key={i} href={href} className="font-semibold text-teal-700 underline decoration-teal-400/60 underline-offset-2 hover:text-teal-900">
            {label}
          </Link>
        );
      }
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="sponsored noopener noreferrer"
          className="font-semibold text-teal-700 underline decoration-teal-400/60 underline-offset-2"
        >
          {label}
        </a>
      );
    }
    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldMatch) {
      return <strong key={i} className="font-bold text-slate-900">{boldMatch[1]}</strong>;
    }
    return <span key={i}>{part}</span>;
  });
}

export default function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="space-y-5 text-[1.03rem] leading-[1.78] text-slate-700">
      {blocks.map((b, idx) => {
        if (b.type === "h2" && b.text) {
          return (
            <h2
              key={idx}
              id={slugify(b.text)}
              className="mt-10 pt-2 font-display text-2xl sm:text-[1.75rem] font-extrabold text-slate-950 scroll-mt-24"
            >
              {b.text}
            </h2>
          );
        }
        if (b.type === "h3" && b.text) {
          return (
            <h3 key={idx} className="mt-6 font-display text-xl font-bold text-slate-900">
              {b.text}
            </h3>
          );
        }
        if (b.type === "p" && b.text) {
          return <p key={idx}>{renderInline(b.text)}</p>;
        }
        if (b.type === "ul" && b.items) {
          return (
            <ul key={idx} className="my-4 space-y-2.5 pl-5 list-disc marker:text-teal-600">
              {b.items.map((item, i) => (
                <li key={i}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }
        if (b.type === "ol" && b.items) {
          return (
            <ol key={idx} className="my-4 space-y-2.5 pl-5 list-decimal marker:font-bold marker:text-teal-700">
              {b.items.map((item, i) => (
                <li key={i}>{renderInline(item)}</li>
              ))}
            </ol>
          );
        }
        if (b.type === "callout" && b.text) {
          return (
            <div key={idx} className="my-6 rounded-2xl border-l-4 border-teal-600 bg-teal-50/60 p-5">
              {b.title && (
                <p className="text-xs font-extrabold uppercase tracking-wider text-teal-800 mb-1">
                  {b.title}
                </p>
              )}
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed">{renderInline(b.text)}</p>
            </div>
          );
        }
        if (b.type === "table" && b.headers && b.rows) {
          return (
            <div key={idx} className="my-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    {b.headers.map((h, i) => (
                      <th key={i} className="px-4 py-3 text-xs font-bold uppercase tracking-wider">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {b.rows.map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-3 text-slate-700">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}
