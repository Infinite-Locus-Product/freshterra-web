import type { BlogStoryEntry } from "./blog-story-types";

/** The article body as the editor typed it (JSON, one line per paragraph). */
export const STORY_BODY_JSON = {
  description: "Winter is when Indian markets quietly show off.",
  sections: [
    {
      title: "Why eat with the seasons",
      body: "Produce picked at its natural peak carries more flavour.",
    },
    {
      title: "Eight picks to put in your basket",
      items: [
        {
          title: "Carrots",
          description: "Sweetest from December to February.",
        },
        { title: "Green peas", description: "Shell them fresh." },
      ],
    },
    {
      type: "quote",
      body: "Buy what the season is already offering.",
    },
    {
      // The live entry stores the image URL under `type` (editor slip).
      type: "https://cdn.example.com/inline.png",
      alt: "Family enjoying a meal",
      caption: "Winter vegetables from partner farms.",
    },
    {
      type: "recipe",
      label: "Quick recipe",
      title: "Roasted carrot and orange salad",
      servings: 4,
      preparation_time: "25 minutes",
      ingredients: ["600 g carrots", "1 orange"],
      method: "Roast the carrots at 200°C for 20 minutes.",
    },
  ],
  footer: {
    author: "Written by Team FreshTerra",
    description: "The people who source, taste and cook what we sell.",
    actions: [
      { label: "Copy link", type: "copy_link" },
      { label: "Share", type: "share" },
    ],
  },
};

/**
 * Re-creates Strapi's rich-text blocks for `json`: one paragraph per line,
 * with any http(s) URL turned into a link node — exactly how the live
 * `story-web.description` arrives today.
 */
export function toRichTextBlocks(json: unknown): unknown[] {
  return JSON.stringify(json, null, 2)
    .split("\n")
    .map((line) => {
      const match = line.match(/^(.*?")(https?:\/\/[^"]+)(".*)$/);
      const children = match
        ? [
            { type: "text", text: match[1] },
            {
              type: "link",
              url: match[2],
              children: [{ type: "text", text: match[2] }],
            },
            { type: "text", text: match[3] },
          ]
        : [{ type: "text", text: line }];
      return { type: "paragraph", children };
    });
}

export const blogStoryApiEntry: BlogStoryEntry = {
  slug: "whats-fresh-this-winter",
  tag: "Seasonal Produce",
  heading: "What’s Fresh This Winter: 8 Picks Worth Buying Now",
  read_time: "Team Freshterra  |  Nov 23, 2026  |  6 mins read",
  image_web: "https://cdn.example.com/cover.png",
  image_mweb: null,
  publishedAt: "2026-11-28T07:01:18.754Z",
  updatedAt: "2026-11-28T07:01:18.668Z",
  description: toRichTextBlocks(STORY_BODY_JSON),
  seo: [{ metaTitle: "story page", metaDescription: "a" }],
  keep_reading: {
    heading: "Keep Reading",
    reading_story: [
      {
        id: 7,
        tag: "Recipes",
        title: "Five Weeknight Dinners",
        image_web: "https://cdn.example.com/c7.png",
        read_time: "Team Freshterra  |  Nov 20, 2026  |  5 mins read",
        description: "Simple, colourful and ready in under 30 minutes.",
      },
      { id: 8, tag: "Kitchen Tips", title: "" },
    ],
  },
};
