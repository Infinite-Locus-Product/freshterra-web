import { parseStoryBody } from "./blog-story-body";
import { readCmsString } from "./cms-readers";
import { readCmsSeo } from "./cms-seo";

import type { BlogImage, BlogStory } from "./blog-page-types";
import type { BlogStoryEntry, BlogStoryPageContent } from "./blog-story-types";

type UnknownRecord = Record<string, unknown>;

const DEFAULT_KEEP_READING = "Keep reading";

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : {};
}

function readImage(record: UnknownRecord): BlogImage | null {
  const web = readCmsString(record, "image_web");
  const mweb = readCmsString(record, "image_mweb");
  if (!web && !mweb) return null;
  return { src: web || mweb, srcMobile: mweb || web };
}

function mapReadingStory(raw: unknown, index: number): BlogStory | null {
  const record = asRecord(raw);
  const title = readCmsString(record, "title", "heading");
  if (!title) return null;
  return {
    key:
      typeof record.id === "number"
        ? `reading-${record.id}`
        : `reading-i${index}`,
    tag: readCmsString(record, "tag"),
    title,
    description: readCmsString(record, "description"),
    meta: readCmsString(record, "read_time"),
    image: readImage(record),
  };
}

function mapKeepReading(raw: unknown): BlogStoryPageContent["keepReading"] {
  const record = asRecord(raw);
  const stories = Array.isArray(record.reading_story)
    ? record.reading_story
    : [];
  const items = stories
    .map(mapReadingStory)
    .filter((story): story is BlogStory => story !== null);
  if (items.length === 0) return null;
  return {
    heading: readCmsString(record, "heading") || DEFAULT_KEEP_READING,
    items,
  };
}

/** `seo` is a repeatable component on this type — read the first entry. */
function readStorySeo(record: UnknownRecord) {
  const seo = Array.isArray(record.seo) ? record.seo[0] : record.seo;
  return readCmsSeo({ seo });
}

/**
 * Maps a `story-web` entry into the article layout model. Returns null when
 * the entry has no headline (nothing meaningful to render).
 */
export function mapBlogStoryContent(
  entry: BlogStoryEntry,
  slug: string,
): BlogStoryPageContent | null {
  const record = entry as UnknownRecord;
  const title = readCmsString(record, "heading");
  if (!title) return null;

  const seo = readStorySeo(record);

  return {
    slug: readCmsString(record, "slug") || slug,
    title,
    tag: readCmsString(record, "tag"),
    meta: readCmsString(record, "read_time"),
    cover: readImage(record),
    body: parseStoryBody(record.description),
    keepReading: mapKeepReading(record.keep_reading),
    publishedAt: readCmsString(record, "publishedAt") || null,
    updatedAt: readCmsString(record, "updatedAt") || null,
    ...(seo ? { seo } : {}),
  };
}
