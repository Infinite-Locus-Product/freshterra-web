import { FreshTerraApiError } from "@/lib/clients/freshterra-api";

import { mapBlogStoryContent } from "./blog-story-mapper";
import { blogStoryEntrySchema } from "./blog-story-types";
import {
  CMS_BLOG_STORY_REVALIDATE_SECONDS,
  CMS_BLOG_STORY_TAGS,
  cmsBlogStoryTag,
} from "./cms-cache-tags";
import { getContentEntry } from "./content-entry-service";

import type { BlogStoryEntry, BlogStoryPageContent } from "./blog-story-types";
import type {
  ContentEntryParams,
  ContentEntryRequestOptions,
} from "./content-entry-service";

export const BLOG_STORY_CONTENT_TYPE = "story-webs";

type BlogStoryRequestOptions = Pick<
  ContentEntryRequestOptions<BlogStoryEntry>,
  "signal" | "token"
>;

/** Fetches one article from `GET /api/v1/content/story-webs/:slug?locale=`. */
export async function getBlogStory(
  slug: string,
  params: ContentEntryParams = {},
  options: BlogStoryRequestOptions = {},
): Promise<BlogStoryEntry> {
  return getContentEntry<BlogStoryEntry>(
    BLOG_STORY_CONTENT_TYPE,
    slug,
    params,
    {
      schema: blogStoryEntrySchema,
      signal: options.signal,
      token: options.token,
      expectedErrorCodes: ["NOT_FOUND"],
      next: {
        tags: [...CMS_BLOG_STORY_TAGS, cmsBlogStoryTag(slug)],
        revalidate: CMS_BLOG_STORY_REVALIDATE_SECONDS,
      },
    },
  );
}

/**
 * Server-side fetch. Returns the mapped article, or null when the slug is
 * unknown/unpublished or the request fails, so the route can `notFound()`.
 */
export async function fetchBlogStorySafe(
  slug: string,
  params: ContentEntryParams = {},
): Promise<BlogStoryPageContent | null> {
  try {
    const entry = await getBlogStory(slug, params);
    const content = mapBlogStoryContent(entry, slug);
    if (content && !content.body) {
      console.warn(
        `[blog-story] "${slug}" body could not be parsed — check the CMS description JSON.`,
      );
    }
    return content;
  } catch (error) {
    if (error instanceof FreshTerraApiError && error.code === "NOT_FOUND") {
      return null;
    }
    console.warn(
      "[blog-story] fetch failed:",
      error instanceof Error ? error.message : error,
    );
    return null;
  }
}
