import { describe, expect, it } from "vitest";

import {
  filterStoriesByTag,
  hasBlogPageContent,
  mapBlogPageContent,
} from "./blog-page-mapper";
import { blogContentSchema } from "./blog-page-types";
import { blogApiEntry } from "./blog-page.fixture";

describe("mapBlogPageContent", () => {
  const content = mapBlogPageContent(blogApiEntry);

  it("maps the hero copy", () => {
    expect(content.hero).toEqual({
      title: "The Freshterra Journal",
      tagline: "Bringing freshness to your table",
      description: "Seasonal produce guides, easy family recipes.",
    });
  });

  it("maps tags with their featured story and drops unnamed tags", () => {
    expect(content.tags.map((tag) => tag.label)).toEqual(["All", "Recipes"]);
    expect(content.tags[0]?.showsAll).toBe(true);
    expect(content.tags[1]?.showsAll).toBe(false);
    expect(content.tags[0]?.featured).toMatchObject({
      label: "Featured  ·  Seasonal Produce",
      title: "What’s Fresh This Winter",
      image: {
        src: "https://cdn.example.com/featured.png",
        srcMobile: "https://cdn.example.com/featured.png",
      },
      cta: null,
    });
  });

  it("builds the CTA only when the CMS provides a story URL", () => {
    expect(content.tags[1]?.featured?.cta).toEqual({
      label: "Read the story",
      href: "/blog/weeknight-recipes",
    });
  });

  it("accepts a populated story-web relation and links it by slug", () => {
    const withRelation = (storyWeb: unknown) =>
      mapBlogPageContent(
        blogContentSchema.parse({
          tag_section: {
            tags: [{ tag_name: "All", heading: "Winter", story_web: storyWeb }],
          },
        }),
      ).tags[0]?.featured?.cta;

    expect(
      withRelation({ documentId: "cny8", slug: "winter-picks", tag: "x" }),
    ).toEqual({ label: "Read the story", href: "/blog/winter-picks" });
    // Relation without a slug has no public URL yet → no dead link.
    expect(
      withRelation({
        documentId: "cny8",
        description: [{ type: "paragraph" }],
      }),
    ).toBeNull();
  });

  it("maps stories, keeps per-breakpoint images and drops untitled ones", () => {
    expect(content.stories.heading).toBe("Latest Stories");
    expect(content.stories.loadMoreLabel).toBe("Load more stories");
    expect(content.stories.items.map((story) => story.key)).toEqual([
      "story-7",
      "story-9",
    ]);
    expect(content.stories.items[1]?.image).toEqual({
      src: "https://cdn.example.com/cover-9.png",
      srcMobile: "https://cdn.example.com/cover-9-m.png",
    });
  });

  it("maps the newsletter with a null link when none is set", () => {
    expect(content.newsletter).toEqual({
      heading: "Fresh Stories, Delivered Weekly",
      description: "One email a week.",
      ctaLabel: "Subscribe",
      placeholder: "Enter your email address",
    });
  });

  it("reads SEO from the repeatable seo array", () => {
    expect(content.seo).toEqual({ title: "blog", description: "a" });
  });

  it("falls back to defaults for an empty entry", () => {
    const empty = mapBlogPageContent({});
    expect(empty.hero.title).toBe("The Freshterra Journal");
    expect(empty.tags).toEqual([]);
    expect(empty.stories.items).toEqual([]);
    expect(empty.newsletter).toBeNull();
    expect(hasBlogPageContent(empty)).toBe(false);
  });
});

describe("filterStoriesByTag", () => {
  const { tags, stories } = mapBlogPageContent(blogApiEntry);

  it("returns every story for the All chip or no chip", () => {
    expect(filterStoriesByTag(stories.items, tags[0])).toHaveLength(2);
    expect(filterStoriesByTag(stories.items, undefined)).toHaveLength(2);
  });

  it("matches the story tag case-insensitively", () => {
    const recipes = filterStoriesByTag(stories.items, {
      ...tags[1]!,
      label: "recipes",
    });
    expect(recipes.map((story) => story.title)).toEqual([
      "Five Weeknight Dinners",
    ]);
  });
});
