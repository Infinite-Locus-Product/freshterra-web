import { z } from "zod";

import type { SeoOverrides } from "@/lib/seo/pageMetadata";

import type { BlogImage, BlogStory } from "./blog-page-types";

const cmsText = z.string().nullable().optional();

/**
 * CMS collection type — `GET /api/v1/content/story-webs/:slug`.
 *
 * `description` holds the article body. Today it is a Strapi rich-text
 * (blocks) field whose paragraphs spell out a JSON document; it may later
 * become a JSON field (object) or plain string. Validation stays permissive
 * and `blog-story-body.ts` normalises all three shapes.
 */
export const blogStoryEntrySchema = z
  .object({
    slug: cmsText,
    tag: cmsText,
    heading: cmsText,
    read_time: cmsText,
    image_web: cmsText,
    image_mweb: cmsText,
    description: z.unknown().optional(),
    publishedAt: cmsText,
    updatedAt: cmsText,
    keep_reading: z.unknown().optional(),
  })
  .catchall(z.unknown());

export type BlogStoryEntry = z.infer<typeof blogStoryEntrySchema>;

/** A titled run of copy and/or a "picks" list (bold name — description). */
export type StorySectionBlock = {
  kind: "section";
  key: string;
  title: string;
  paragraphs: string[];
  items: { title: string; description: string }[];
};

export type StoryQuoteBlock = {
  kind: "quote";
  key: string;
  text: string;
  attribution: string;
};

export type StoryImageBlock = {
  kind: "image";
  key: string;
  src: string;
  alt: string;
  caption: string;
};

export type StoryRecipeBlock = {
  kind: "recipe";
  key: string;
  label: string;
  title: string;
  /** "Serves 4  |  25 minutes" */
  meta: string;
  ingredients: string[];
  method: string;
};

export type StoryBlock =
  | StorySectionBlock
  | StoryQuoteBlock
  | StoryImageBlock
  | StoryRecipeBlock;

export type StoryShareAction = {
  type: "copy_link" | "share";
  label: string;
};

export type StoryFooter = {
  author: string;
  description: string;
  actions: StoryShareAction[];
};

export type StoryBody = {
  intro: string;
  blocks: StoryBlock[];
  footer: StoryFooter | null;
};

export type BlogStoryPageContent = {
  slug: string;
  title: string;
  tag: string;
  meta: string;
  cover: BlogImage | null;
  /** null when the CMS body could not be read — the page shows a notice. */
  body: StoryBody | null;
  keepReading: { heading: string; items: BlogStory[] } | null;
  publishedAt: string | null;
  updatedAt: string | null;
  seo?: SeoOverrides | null;
};
