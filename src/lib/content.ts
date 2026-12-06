import fs from "node:fs";
import path from "node:path";
import categoriesData from "@/data/categories.json";

export interface CategoryMeta {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  badge: string;
}

export interface ArticleBlock {
  type: "p" | "h2" | "h3" | "ul" | "ol" | "callout" | "table";
  text?: string;
  items?: string[];
  title?: string;
  headers?: string[];
  rows?: string[][];
}

export interface ComparisonRow {
  product: string;
  bestFor: string;
  materialOrType: string;
  ratingOrSpec: string;
  priceTier: string;
  amazonProductId: string;
}

export interface ArticleData {
  id: number;
  type: "transactional" | "informational";
  cluster: string;
  slug: string;
  primaryKeyword: string;
  title: string;
  metaDescription: string;
  quickAnswer: string;
  datePublished: string;
  dateModified: string;
  readingMinutes: number;
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  amazonProductIds: string[];
  targetTransactionalSlug: string;
  relatedSlugs: string[];
  blocks: ArticleBlock[];
  faqs: { q: string; a: string }[];
  // Transactional-only commercial fields
  verdict?: {
    topPickTitle: string;
    topPickReason: string;
    budgetPickTitle: string;
    budgetPickReason: string;
  };
  comparisonTable?: ComparisonRow[];
  prosCons?: {
    pros: string[];
    cons: string[];
  };
  buyersChecklist?: string[];
}

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

export function getCategories(): CategoryMeta[] {
  return categoriesData as CategoryMeta[];
}

export function getCategory(slug: string): CategoryMeta | undefined {
  return getCategories().find((c) => c.slug === slug);
}

let cachedAll: ArticleData[] | null = null;

export function getAllArticles(forceReload = false): ArticleData[] {
  if (cachedAll && !forceReload && process.env.NODE_ENV === "production") {
    return cachedAll;
  }
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
  const list: ArticleData[] = [];
  for (const file of files) {
    try {
      const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8");
      const parsed = JSON.parse(raw) as ArticleData;
      if (parsed && parsed.slug) list.push(parsed);
    } catch {
      // skip malformed files
    }
  }
  list.sort((a, b) => a.id - b.id);
  cachedAll = list;
  return list;
}

export function getArticleBySlug(slug: string): ArticleData | undefined {
  const filePath = path.join(ARTICLES_DIR, `${slug}.json`);
  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf8")) as ArticleData;
    } catch {
      return undefined;
    }
  }
  return getAllArticles().find((a) => a.slug === slug);
}

export function getArticlesByCluster(cluster: string): ArticleData[] {
  return getAllArticles().filter((a) => a.cluster === cluster);
}

export function stripMd(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1");
}
