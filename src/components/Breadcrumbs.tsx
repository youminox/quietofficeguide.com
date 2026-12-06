import Link from "next/link";
import { SITE_URL } from "@/lib/client-constants";

export interface Crumb {
  name: string;
  href: string;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const fullItems = [{ name: "Home", href: "/" }, ...items];

  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: fullItems.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.href}`,
    })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <nav aria-label="Breadcrumb" className="text-xs font-medium text-slate-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          {fullItems.map((item, idx) => {
            const isLast = idx === fullItems.length - 1;
            return (
              <li key={item.href} className="flex items-center gap-1.5">
                {idx > 0 && <span aria-hidden="true">/</span>}
                {isLast ? (
                  <span className="text-slate-900 font-semibold line-clamp-1">{item.name}</span>
                ) : (
                  <Link href={item.href} className="hover:text-teal-700 transition">
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
