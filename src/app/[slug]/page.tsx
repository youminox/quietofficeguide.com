import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import { SITE_URL, SITE_NAME } from "@/lib/client-constants";
import { getAllArticles, getArticleBySlug } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  const articles = getAllArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  const canonical = `${SITE_URL}/${article.slug}/`;
  const imageUrl = `${SITE_URL}${article.image.src}`;

  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      siteName: SITE_NAME,
      title: article.title,
      description: article.metaDescription,
      images: [
        {
          url: imageUrl,
          width: article.image.width || 800,
          height: article.image.height || 450,
          alt: article.image.alt,
        },
      ],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();
  return <ArticleLayout article={article} />;
}
