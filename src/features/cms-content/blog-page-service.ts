import { FreshTerraApiError } from "@/lib/clients/freshterra-api";

import { hasBlogPageContent, mapBlogPageContent } from "./blog-page-mapper";
import { blogContentSchema } from "./blog-page-types";
import {
  CMS_BLOG_PAGE_REVALIDATE_SECONDS,
  CMS_BLOG_PAGE_TAGS,
} from "./cms-cache-tags";
import { getSingleContent } from "./single-content-service";

import type { BlogContent, BlogPageContent } from "./blog-page-types";
import type {
  ContentEntryParams,
  ContentEntryRequestOptions,
} from "./content-entry-service";

export const BLOG_PAGE_CONTENT_TYPE = "blog";

type BlogPageRequestOptions = Pick<
  ContentEntryRequestOptions<BlogContent>,
  "signal" | "token"
>;

/**
 * Fetches the blog single type from `GET /api/v1/content/single/blog?locale=`.
 * The BFF returns every component populated, so no `populate` params are needed.
 */
export async function getBlogPageContent(
  params: ContentEntryParams = {},
  options: BlogPageRequestOptions = {},
): Promise<BlogContent> {
  return getSingleContent<BlogContent>(BLOG_PAGE_CONTENT_TYPE, params, {
    schema: blogContentSchema,
    signal: options.signal,
    token: options.token,
    next: {
      tags: [...CMS_BLOG_PAGE_TAGS],
      revalidate: CMS_BLOG_PAGE_REVALIDATE_SECONDS,
    },
  });
}

/**
 * Server-side fetch. Returns the mapped content, or null when the entry is
 * missing, unpublished or empty, so the route can fall through to `notFound()`.
 */
export async function fetchBlogPageContentSafe(
  params: ContentEntryParams = {},
): Promise<BlogPageContent | null> {
  try {
    const entry = await getBlogPageContent(params);
    const content = mapBlogPageContent(entry);
    return hasBlogPageContent(content) ? content : null;
  } catch (error) {
    if (error instanceof FreshTerraApiError && error.code === "NOT_FOUND") {
      return null;
    }
    console.warn(
      "[blog-page] fetch failed:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}
