import { z } from "zod";

import type { SeoOverrides } from "@/lib/seo/pageMetadata";

const cmsText = z.string().nullable().optional();

/**
 * One chip in `tag_section.tags`. Each tag carries the featured story shown
 * in the hero card while that chip is selected.
 */
export const blogTagSchema = z
  .object({
    id: z.number().optional(),
    tag_name: cmsText,
    feature_tag: cmsText,
    heading: cmsText,
    description: cmsText,
    read_time: cmsText,
    read_story_cta: cmsText,
    image_web: cmsText,
    image_mweb: cmsText,
    /**
     * The `story-web` relation behind "Read the story": a populated entry
     * (`{ documentId, slug?, heading, … }`), a plain URL, or null. Left
     * unvalidated here so a relation shape change can never fail the whole
     * page; the mapper reads only what it needs.
     */
    story_web: z.unknown().optional(),
  })
  .catchall(z.unknown());

/** One card in `story_section.story_component`. */
export const blogStorySchema = z
  .object({
    id: z.number().optional(),
    tag: cmsText,
    heading: cmsText,
    description: cmsText,
    read_time: cmsText,
    image_web: cmsText,
    image_mweb: cmsText,
  })
  .catchall(z.unknown());

/** CMS single type — `GET /api/v1/content/single/blog`. */
export const blogContentSchema = z
  .object({
    heading: cmsText,
    subheading: cmsText,
    description: cmsText,
    tag_section: z
      .object({ tags: z.array(blogTagSchema).nullable().optional() })
      .catchall(z.unknown())
      .nullable()
      .optional(),
    story_section: z
      .object({
        heading: cmsText,
        load_more_cta: cmsText,
        story_component: z.array(blogStorySchema).nullable().optional(),
      })
      .catchall(z.unknown())
      .nullable()
      .optional(),
    subscription_section: z
      .object({
        heading: cmsText,
        subheading: cmsText,
        subscribe_cta: cmsText,
        subscribe_placeholder: cmsText,
      })
      .catchall(z.unknown())
      .nullable()
      .optional(),
  })
  .catchall(z.unknown());

export type BlogContent = z.infer<typeof blogContentSchema>;

export type BlogImage = {
  /** Desktop asset; falls back to the mWeb asset when absent. */
  src: string;
  /** mWeb asset; falls back to the desktop asset when absent. */
  srcMobile: string;
};

export type BlogFeaturedStory = {
  label: string;
  title: string;
  description: string;
  meta: string;
  image: BlogImage | null;
  cta: { label: string; href: string } | null;
};

export type BlogTag = {
  key: string;
  label: string;
  /** True for the "All" chip — selecting it shows every story. */
  showsAll: boolean;
  featured: BlogFeaturedStory | null;
};

export type BlogStory = {
  key: string;
  tag: string;
  title: string;
  description: string;
  meta: string;
  image: BlogImage | null;
};

export type BlogNewsletter = {
  heading: string;
  description: string;
  ctaLabel: string;
  placeholder: string;
};

export type BlogPageContent = {
  hero: {
    title: string;
    tagline: string;
    description: string;
  };
  tags: BlogTag[];
  stories: {
    heading: string;
    loadMoreLabel: string;
    items: BlogStory[];
  };
  newsletter: BlogNewsletter | null;
  seo?: SeoOverrides | null;
};
