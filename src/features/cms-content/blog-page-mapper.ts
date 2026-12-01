import { normalizeCmsDeeplink } from "./cms-href";
import { readCmsString } from "./cms-readers";
import { readCmsSeo } from "./cms-seo";

import type {
  BlogContent,
  BlogFeaturedStory,
  BlogImage,
  BlogNewsletter,
  BlogPageContent,
  BlogStory,
  BlogTag,
} from "./blog-page-types";

type UnknownRecord = Record<string, unknown>;

const DEFAULT_TITLE = "The Freshterra Journal";
const DEFAULT_STORIES_HEADING = "Latest stories";
const DEFAULT_LOAD_MORE = "Load more stories";
const DEFAULT_READ_STORY = "Read the story";
const DEFAULT_SUBSCRIBE = "Subscribe";
const DEFAULT_PLACEHOLDER = "Enter your email address";

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : {};
}

function asRecords(value: unknown): UnknownRecord[] {
  return Array.isArray(value) ? value.map(asRecord) : [];
}

function itemKey(prefix: string, id: unknown, index: number): string {
  return typeof id === "number" ? `${prefix}-${id}` : `${prefix}-i${index}`;
}

function readImage(record: UnknownRecord): BlogImage | null {
  const web = readCmsString(record, "image_web");
  const mweb = readCmsString(record, "image_mweb");
  if (!web && !mweb) return null;
  return { src: web || mweb, srcMobile: mweb || web };
}

/**
 * Resolves the "Read the story" target from `story_web`: a plain URL/path, or
 * a populated `story-web` relation linked by its slug. A relation without a
 * slug has no public URL yet, so it yields no link rather than a dead one.
 */
function readStoryHref(storyWeb: unknown): string | undefined {
  if (typeof storyWeb === "string") return normalizeCmsDeeplink(storyWeb);
  const slug = readCmsString(asRecord(storyWeb), "slug");
  return slug ? `/blog/${encodeURIComponent(slug)}` : undefined;
}

/** Sentence-case CMS CTAs like "Read The Story" are kept as authored. */
function mapFeatured(raw: UnknownRecord): BlogFeaturedStory | null {
  const title = readCmsString(raw, "heading");
  if (!title) return null;

  const href = readStoryHref(raw.story_web);

  return {
    label: readCmsString(raw, "feature_tag"),
    title,
    description: readCmsString(raw, "description"),
    meta: readCmsString(raw, "read_time"),
    image: readImage(raw),
    cta: href
      ? {
          label: readCmsString(raw, "read_story_cta") || DEFAULT_READ_STORY,
          href,
        }
      : null,
  };
}

function mapTag(raw: UnknownRecord, index: number): BlogTag | null {
  const label = readCmsString(raw, "tag_name");
  if (!label) return null;

  return {
    key: itemKey("tag", raw.id, index),
    label,
    showsAll: label.toLowerCase() === "all",
    featured: mapFeatured(raw),
  };
}

function mapStory(raw: UnknownRecord, index: number): BlogStory | null {
  const title = readCmsString(raw, "heading");
  if (!title) return null;

  return {
    key: itemKey("story", raw.id, index),
    tag: readCmsString(raw, "tag"),
    title,
    description: readCmsString(raw, "description"),
    meta: readCmsString(raw, "read_time"),
    image: readImage(raw),
  };
}

function mapNewsletter(raw: UnknownRecord): BlogNewsletter | null {
  const heading = readCmsString(raw, "heading");
  if (!heading) return null;

  return {
    heading,
    description: readCmsString(raw, "subheading"),
    ctaLabel: readCmsString(raw, "subscribe_cta") || DEFAULT_SUBSCRIBE,
    placeholder:
      readCmsString(raw, "subscribe_placeholder") || DEFAULT_PLACEHOLDER,
  };
}

/**
 * `seo` arrives as a one-item array on this type (repeatable component),
 * whereas `readCmsSeo` expects a single object.
 */
function readBlogSeo(record: UnknownRecord) {
  const seo = Array.isArray(record.seo) ? record.seo[0] : record.seo;
  return readCmsSeo({ seo });
}

/** Maps the Strapi `blog` single type into the blog listing layout model. */
export function mapBlogPageContent(input: BlogContent): BlogPageContent {
  const record = input as UnknownRecord;
  const storySection = asRecord(record.story_section);
  const tagSection = asRecord(record.tag_section);

  const tags = asRecords(tagSection.tags)
    .map(mapTag)
    .filter((tag): tag is BlogTag => tag !== null);

  const items = asRecords(storySection.story_component)
    .map(mapStory)
    .filter((story): story is BlogStory => story !== null);

  const seo = readBlogSeo(record);

  return {
    hero: {
      title: readCmsString(record, "heading") || DEFAULT_TITLE,
      tagline: readCmsString(record, "subheading"),
      description: readCmsString(record, "description"),
    },
    tags,
    stories: {
      heading:
        readCmsString(storySection, "heading") || DEFAULT_STORIES_HEADING,
      loadMoreLabel:
        readCmsString(storySection, "load_more_cta") || DEFAULT_LOAD_MORE,
      items,
    },
    newsletter: mapNewsletter(asRecord(record.subscription_section)),
    ...(seo ? { seo } : {}),
  };
}

/** True when there is at least a featured story or a story card to show. */
export function hasBlogPageContent(content: BlogPageContent): boolean {
  return (
    content.stories.items.length > 0 ||
    content.tags.some((tag) => tag.featured !== null)
  );
}

/** Stories visible for the selected chip; "All" (or no chip) shows every one. */
export function filterStoriesByTag(
  stories: readonly BlogStory[],
  tag: BlogTag | undefined,
): BlogStory[] {
  if (!tag || tag.showsAll) return [...stories];
  const wanted = tag.label.toLowerCase();
  return stories.filter((story) => story.tag.toLowerCase() === wanted);
}
