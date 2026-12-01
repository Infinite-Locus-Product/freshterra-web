import { cache } from "react";

import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { buildPageMetadata, siteTitle } from "@/lib/seo/pageMetadata";

import BlogPageLayout from "@/components/blog/BlogPageLayout";

import { fetchBlogPageContentSafe } from "@/features/cms-content/blog-page-service";

/**
 * ISR: re-fetch CMS content every 10 min (matches
 * `CMS_BLOG_PAGE_REVALIDATE_SECONDS`). Must stay a literal — Next only
 * statically analyses segment config exports.
 */
export const revalidate = 600;

const PAGE_DESCRIPTION =
  "Seasonal produce guides, easy family recipes and nutrition know-how from the people who source your food.";

/** Deduped so generateMetadata + the page body share one BFF request. */
const loadBlogPage = cache(() => fetchBlogPageContentSafe());

export async function generateMetadata(): Promise<Metadata> {
  const content = await loadBlogPage();

  return buildPageMetadata({
    path: "/blog",
    fallbackTitle: siteTitle("The Freshterra Journal"),
    fallbackDescription: content?.hero.description || PAGE_DESCRIPTION,
    seo: content?.seo,
  });
}

/**
 * Renders the blog listing from the CMS single type
 * (`GET /api/v1/content/single/blog`). 404s when the entry is unavailable.
 */
export default async function BlogPage() {
  const content = await loadBlogPage();
  if (!content) notFound();

  return <BlogPageLayout content={content} />;
}
