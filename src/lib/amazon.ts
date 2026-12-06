import productsData from "@/data/amazon-products.json";
import { AMAZON_TAG_US, AMAZON_TAG_ES } from "@/lib/client-constants";

export { AMAZON_TAG_US, AMAZON_TAG_ES };

export type AmazonStoreRegion = "US" | "ES";

export interface AmazonProduct {
  id: string;
  category: string;
  badge: string;
  brand: string;
  title: string;
  subtitle: string;
  specs: Record<string, string>;
  features: string[];
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

export const AMAZON_PRODUCTS: AmazonProduct[] = productsData as unknown as AmazonProduct[];

const BY_ID = new Map<string, AmazonProduct>(AMAZON_PRODUCTS.map((p) => [p.id, p]));

export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") return "US";
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "US";
  }
}

export function buildAmazonUrl(product: AmazonProduct, region: AmazonStoreRegion = "US"): string {
  if (region === "ES") {
    return `https://www.amazon.es/s?k=${encodeURIComponent(product.queryES)}&tag=${AMAZON_TAG_ES}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(product.queryUS)}&tag=${AMAZON_TAG_US}`;
}

export function buildAmazonSearchUrl(query: string, region: AmazonStoreRegion = "US"): string {
  if (region === "ES") {
    return `https://www.amazon.es/s?k=${encodeURIComponent(query)}&tag=${AMAZON_TAG_ES}`;
  }
  return `https://www.amazon.com/s?k=${encodeURIComponent(query)}&tag=${AMAZON_TAG_US}`;
}

export function getAmazonProductById(id: string): AmazonProduct | undefined {
  return BY_ID.get(id);
}

export function getProductsForArticle(ids?: string[], cluster?: string, count = 3): AmazonProduct[] {
  const out: AmazonProduct[] = [];
  const used = new Set<string>();

  if (Array.isArray(ids)) {
    for (const id of ids) {
      const p = BY_ID.get(id);
      if (p && !used.has(p.id)) {
        used.add(p.id);
        out.push(p);
      }
    }
  }

  if (cluster) {
    const clusterCategoryMap: Record<string, string> = {
      "acoustic-wall-panels": "acoustic-panels",
      "door-soundproofing": "door-seals",
      "video-call-echo": "acoustic-panels",
      "microphones-desk-gear": "microphones",
      "ceiling-floor-windows": "window-floor",
      "layout-diy-acoustics": "layout-diy",
      "renter-apartment-fixes": "layout-diy",
      "acoustic-math-budgeting": "acoustic-panels",
    };
    const cat = clusterCategoryMap[cluster];
    if (cat) {
      for (const p of AMAZON_PRODUCTS) {
        if (out.length >= count) break;
        if (p.category === cat && !used.has(p.id)) {
          used.add(p.id);
          out.push(p);
        }
      }
    }
  }

  for (const p of AMAZON_PRODUCTS) {
    if (out.length >= count) break;
    if (!used.has(p.id)) {
      used.add(p.id);
      out.push(p);
    }
  }

  return out.slice(0, count);
}
