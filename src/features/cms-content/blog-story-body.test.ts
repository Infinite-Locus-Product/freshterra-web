import { describe, expect, it } from "vitest";

import { blocksToPlainText, parseStoryBody } from "./blog-story-body";
import { STORY_BODY_JSON, toRichTextBlocks } from "./blog-story.fixture";

describe("blocksToPlainText", () => {
  it("joins paragraphs by line and keeps link text inline", () => {
    expect(
      blocksToPlainText([
        { type: "paragraph", children: [{ type: "text", text: "{" }] },
        {
          type: "paragraph",
          children: [
            { type: "text", text: '"a": "' },
            {
              type: "link",
              url: "https://x.io/i.png",
              children: [{ type: "text", text: "https://x.io/i.png" }],
            },
            { type: "text", text: '"' },
          ],
        },
        { type: "paragraph", children: [{ type: "text", text: "}" }] },
      ]),
    ).toBe('{\n"a": "https://x.io/i.png"\n}');
  });
});

describe("parseStoryBody", () => {
  it("reads JSON typed into rich-text blocks (today's CMS shape)", () => {
    const body = parseStoryBody(toRichTextBlocks(STORY_BODY_JSON));

    expect(body?.intro).toBe("Winter is when Indian markets quietly show off.");
    expect(body?.blocks.map((block) => block.kind)).toEqual([
      "section",
      "section",
      "quote",
      "image",
      "recipe",
    ]);
  });

  it("maps every block type", () => {
    const blocks = parseStoryBody(STORY_BODY_JSON)!.blocks;

    expect(blocks[0]).toMatchObject({
      title: "Why eat with the seasons",
      paragraphs: ["Produce picked at its natural peak carries more flavour."],
      items: [],
    });
    expect(blocks[1]).toMatchObject({
      title: "Eight picks to put in your basket",
      items: [
        {
          title: "Carrots",
          description: "Sweetest from December to February.",
        },
        { title: "Green peas", description: "Shell them fresh." },
      ],
    });
    expect(blocks[2]).toMatchObject({
      kind: "quote",
      text: "Buy what the season is already offering.",
      attribution: "",
    });
    expect(blocks[3]).toMatchObject({
      kind: "image",
      src: "https://cdn.example.com/inline.png",
      alt: "Family enjoying a meal",
      caption: "Winter vegetables from partner farms.",
    });
    expect(blocks[4]).toMatchObject({
      kind: "recipe",
      label: "Quick recipe",
      meta: "Serves 4  |  25 minutes",
      ingredients: ["600 g carrots", "1 orange"],
    });
  });

  it("maps the footer and its share actions", () => {
    expect(parseStoryBody(STORY_BODY_JSON)?.footer).toEqual({
      author: "Written by Team FreshTerra",
      description: "The people who source, taste and cook what we sell.",
      actions: [
        { type: "copy_link", label: "Copy link" },
        { type: "share", label: "Share" },
      ],
    });
  });

  it("falls back to both share actions when the CMS lists none", () => {
    const body = parseStoryBody({
      description: "Intro",
      footer: { author: "Team" },
    });
    expect(body?.footer?.actions.map((action) => action.type)).toEqual([
      "copy_link",
      "share",
    ]);
  });

  it("accepts a JSON string and a proper image block", () => {
    const body = parseStoryBody(
      JSON.stringify({
        sections: [{ type: "image", src: "https://cdn.example.com/a.png" }],
      }),
    );
    expect(body?.blocks[0]).toMatchObject({
      kind: "image",
      src: "https://cdn.example.com/a.png",
    });
  });

  it("tolerates non-breaking spaces from the rich-text editor", () => {
    expect(parseStoryBody('{ "description": "Hello"}')?.intro).toBe("Hello");
  });

  it("returns null for malformed JSON or an empty document", () => {
    expect(parseStoryBody('{ "description": "missing brace"')).toBeNull();
    expect(
      parseStoryBody([
        { type: "paragraph", children: [{ type: "text", text: "Just prose" }] },
      ]),
    ).toBeNull();
    expect(parseStoryBody({ sections: [{ unknown: true }] })).toBeNull();
    expect(parseStoryBody(null)).toBeNull();
  });
});
