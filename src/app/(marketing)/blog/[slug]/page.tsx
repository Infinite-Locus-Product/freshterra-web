import { cache } from "react";

import type { Metadata } from "next";

import { notFound } from "next/navigation";

import { env } from "@/lib/config/env";
import { blogPostingJsonLd, breadcrumbListJsonLd } from "@/lib/seo/jsonLd";
import { buildPageMetadata, siteTitle } from "@/lib/seo/pageMetadata";

import BlogStoryPageLayout from "@/components/blog/BlogStoryPageLayout";
import { JsonLd } from "@/components/seo/JsonLd";

import { fetchBlogStorySafe } from "@/features/cms-content/blog-story-service";

/** ISR: matches `CMS_BLOG_STORY_REVALIDATE_SECONDS` (must stay a literal). */
export const revalidate = 600;

type BlogStoryPageProps = {
  params: Promise<{ slug: string }>;
};

/** Deduped so generateMetadata + the page body share one BFF request. */
const loadStory = cache((slug: string) => fetchBlogStorySafe(slug));

export async function generateMetadata({
  params,
}: BlogStoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const content = await loadStory(slug);
  if (!content) return { title: siteTitle("The Freshterra Journal") };

  return buildPageMetadata({
    path: `/blog/${content.slug}`,
    fallbackTitle: siteTitle(content.title),
    fallbackDescription:
      content.body?.intro ||
      "Seasonal produce guides, easy family recipes and nutrition know-how from FreshTerra.",
    seo: content.seo,
    fallbackImage: content.cover?.src,
  });
}

/**
 * Journal article from the CMS `story-web` collection
 * (`GET /api/v1/content/story-webs/:slug`). 404s for unknown slugs.
 */
export default async function BlogStoryPage({ params }: BlogStoryPageProps) {
  const { slug } = await params;
  const content = await loadStory(slug);
  if (!content) notFound();

  const baseUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  const path = `/blog/${content.slug}`;

  return (
    <>
      <JsonLd
        data={blogPostingJsonLd({
          baseUrl,
          path,
          headline: content.title,
          description: content.body?.intro,
          image: content.cover?.src,
          datePublished: content.publishedAt,
          dateModified: content.updatedAt,
        })}
      />
      <JsonLd
        data={breadcrumbListJsonLd({
          baseUrl,
          items: [
            { name: "Journal", path: "/blog" },
            { name: content.title, path },
          ],
        })}
      />
      <BlogStoryPageLayout content={content} />
    </>
  );
}
