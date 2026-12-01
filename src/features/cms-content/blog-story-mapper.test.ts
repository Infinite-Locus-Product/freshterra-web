import { describe, expect, it } from "vitest";

import { mapBlogStoryContent } from "./blog-story-mapper";
import { blogStoryApiEntry } from "./blog-story.fixture";

describe("mapBlogStoryContent", () => {
  const content = mapBlogStoryContent(blogStoryApiEntry, "requested-slug")!;

  it("maps the article header, cover and dates", () => {
    expect(content).toMatchObject({
      slug: "whats-fresh-this-winter",
      title: "What’s Fresh This Winter: 8 Picks Worth Buying Now",
      tag: "Seasonal Produce",
      meta: "Team Freshterra  |  Nov 23, 2026  |  6 mins read",
      cover: {
        src: "https://cdn.example.com/cover.png",
        srcMobile: "https://cdn.example.com/cover.png",
      },
      publishedAt: "2026-11-28T07:01:18.754Z",
    });
    expect(content.body?.blocks).toHaveLength(5);
  });

  it("maps keep-reading cards and drops untitled ones", () => {
    expect(content.keepReading?.heading).toBe("Keep Reading");
    expect(content.keepReading?.items).toEqual([
      {
        key: "reading-7",
        tag: "Recipes",
        title: "Five Weeknight Dinners",
        description: "Simple, colourful and ready in under 30 minutes.",
        meta: "Team Freshterra  |  Nov 20, 2026  |  5 mins read",
        image: {
          src: "https://cdn.example.com/c7.png",
          srcMobile: "https://cdn.example.com/c7.png",
        },
      },
    ]);
  });

  it("reads SEO from the repeatable seo array", () => {
    expect(content.seo).toEqual({ title: "story page", description: "a" });
  });

  it("keeps the page when the body is unreadable", () => {
    const broken = mapBlogStoryContent(
      { ...blogStoryApiEntry, description: "{ not json" },
      "x",
    );
    expect(broken?.title).toBeTruthy();
    expect(broken?.body).toBeNull();
  });

  it("falls back to the requested slug and returns null without a headline", () => {
    expect(
      mapBlogStoryContent({ ...blogStoryApiEntry, slug: null }, "from-url")
        ?.slug,
    ).toBe("from-url");
    expect(
      mapBlogStoryContent({ ...blogStoryApiEntry, heading: "" }, "x"),
    ).toBeNull();
  });
});
