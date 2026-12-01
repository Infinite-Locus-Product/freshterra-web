import type {
  StoryBlock,
  StoryBody,
  StoryFooter,
  StoryShareAction,
} from "./blog-story-types";

type UnknownRecord = Record<string, unknown>;

const DEFAULT_ACTIONS: StoryShareAction[] = [
  { type: "copy_link", label: "Copy link" },
  { type: "share", label: "Share" },
];

function asRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function text(record: UnknownRecord, ...keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
  }
  return "";
}

function isHttpUrl(value: unknown): value is string {
  return typeof value === "string" && /^https?:\/\/\S+$/i.test(value.trim());
}

/* ── Rich-text (Strapi blocks) → plain text ─────────────────────────────── */

/** Flattens a blocks node's inline children; link nodes keep their text. */
function inlineText(node: unknown): string {
  const record = asRecord(node);
  if (!record) return "";
  if (typeof record.text === "string") return record.text;
  return Array.isArray(record.children)
    ? record.children.map(inlineText).join("")
    : "";
}

/**
 * Joins Strapi blocks paragraphs back into the text the editor typed, one
 * line per paragraph. Exported for tests.
 */
export function blocksToPlainText(blocks: readonly unknown[]): string {
  return blocks.map(inlineText).join("\n");
}

/**
 * Reads the raw `description` into a JSON document. Accepts a JSON field
 * (object), a JSON string, or rich-text blocks that spell out JSON. Returns
 * null when it is none of those or the JSON is malformed.
 */
export function readStoryDocument(description: unknown): UnknownRecord | null {
  const direct = asRecord(description);
  if (direct) return direct;

  const source =
    typeof description === "string"
      ? description
      : Array.isArray(description)
        ? blocksToPlainText(description)
        : "";
  // Rich-text editors insert non-breaking spaces, which JSON rejects.
  const cleaned = source.replace(/ /g, " ").trim();
  if (!cleaned.startsWith("{")) return null;

  try {
    return asRecord(JSON.parse(cleaned));
  } catch {
    return null;
  }
}

/* ── JSON document → typed blocks ───────────────────────────────────────── */

function splitParagraphs(value: string): string[] {
  return value
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function readStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value
        .map((item) => (typeof item === "string" ? item.trim() : ""))
        .filter(Boolean)
    : [];
}

function readImageSrc(record: UnknownRecord): string {
  // `type` is checked last: the current entry stores the image URL there.
  for (const key of ["src", "url", "image", "image_url", "image_web", "type"]) {
    const value = record[key];
    if (isHttpUrl(value)) return value.trim();
  }
  return "";
}

function recipeMeta(record: UnknownRecord): string {
  const servings = text(record, "servings", "serves");
  const time = text(record, "preparation_time", "prep_time", "time");
  return [servings ? `Serves ${servings}` : "", time]
    .filter(Boolean)
    .join("  |  ");
}

function mapBlock(raw: unknown, index: number): StoryBlock | null {
  const record = asRecord(raw);
  if (!record) return null;
  const key = `block-${index}`;
  const type = text(record, "type").toLowerCase();

  if (type === "quote") {
    const quote = text(record, "body", "text", "quote");
    if (!quote) return null;
    return {
      kind: "quote",
      key,
      text: quote,
      attribution: text(record, "attribution", "author", "cite"),
    };
  }

  if (type === "recipe") {
    const title = text(record, "title");
    if (!title) return null;
    return {
      kind: "recipe",
      key,
      label: text(record, "label"),
      title,
      meta: recipeMeta(record),
      ingredients: readStringList(record.ingredients),
      method: text(record, "method"),
    };
  }

  const src = readImageSrc(record);
  if (type === "image" || src) {
    if (!src) return null;
    return {
      kind: "image",
      key,
      src,
      alt: text(record, "alt"),
      caption: text(record, "caption"),
    };
  }

  const items = (Array.isArray(record.items) ? record.items : [])
    .map(asRecord)
    .filter((item): item is UnknownRecord => item !== null)
    .map((item) => ({
      title: text(item, "title", "name"),
      description: text(item, "description", "body"),
    }))
    .filter((item) => item.title || item.description);
  const title = text(record, "title", "heading");
  const paragraphs = splitParagraphs(text(record, "body", "text"));

  if (!title && paragraphs.length === 0 && items.length === 0) return null;
  return { kind: "section", key, title, paragraphs, items };
}

function mapFooter(raw: unknown): StoryFooter | null {
  const record = asRecord(raw);
  if (!record) return null;

  const author = text(record, "author");
  const description = text(record, "description");
  const actions = (Array.isArray(record.actions) ? record.actions : [])
    .map(asRecord)
    .filter((action): action is UnknownRecord => action !== null)
    .map((action): StoryShareAction | null => {
      const type = text(action, "type");
      if (type !== "copy_link" && type !== "share") return null;
      return { type, label: text(action, "label") };
    })
    .filter((action): action is StoryShareAction => action !== null);

  if (!author && !description && actions.length === 0) return null;
  return {
    author,
    description,
    actions: (actions.length > 0 ? actions : DEFAULT_ACTIONS).map((action) => ({
      ...action,
      label: action.label || (action.type === "share" ? "Share" : "Copy link"),
    })),
  };
}

/**
 * Parses the story `description` into renderable blocks. Returns null when the
 * body is unreadable (malformed JSON) or has nothing to render.
 */
export function parseStoryBody(description: unknown): StoryBody | null {
  const document = readStoryDocument(description);
  if (!document) return null;

  const blocks = (Array.isArray(document.sections) ? document.sections : [])
    .map(mapBlock)
    .filter((block): block is StoryBlock => block !== null);
  const intro = text(document, "description", "intro");

  if (!intro && blocks.length === 0) return null;
  return { intro, blocks, footer: mapFooter(document.footer) };
}
