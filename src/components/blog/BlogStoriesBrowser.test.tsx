import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import type {
  BlogPageContent,
  BlogStory,
  BlogTag,
} from "@/features/cms-content/blog-page-types";

import BlogStoriesBrowser, {
  BLOG_STORIES_PAGE_SIZE,
} from "./BlogStoriesBrowser";

function story(index: number, tag: string): BlogStory {
  return {
    key: `story-${index}`,
    tag,
    title: `Story ${index}`,
    description: `Description ${index}`,
    meta: "Team Freshterra  |  Nov 20, 2026  |  5 mins read",
    image: null,
  };
}

function tag(label: string, featuredTitle: string): BlogTag {
  return {
    key: `tag-${label}`,
    label,
    showsAll: label === "All",
    featured: {
      label: `Featured  ·  ${label}`,
      title: featuredTitle,
      description: "",
      meta: "",
      image: null,
      cta: { label: "Read the story", href: "/blog/featured" },
    },
  };
}

const tags = [
  tag("All", "Winter picks"),
  tag("Recipes", "Recipe of the week"),
  tag("Kitchen Tips", "Pantry basics"),
];

function stories(items: BlogStory[]): BlogPageContent["stories"] {
  return {
    heading: "Latest stories",
    loadMoreLabel: "Load more stories",
    items,
  };
}

const eightStories = [
  ...Array.from({ length: 7 }, (_, i) => story(i + 1, "Recipes")),
  story(8, "Nutrition"),
];

describe("BlogStoriesBrowser", () => {
  it("selects the first chip and shows the first page of stories", () => {
    render(<BlogStoriesBrowser tags={tags} stories={stories(eightStories)} />);

    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("heading", { name: "Winter picks" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(
      BLOG_STORIES_PAGE_SIZE + 1, // + the featured card
    );
    expect(screen.getByText("Showing 6 of 8 stories")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Read the story" }),
    ).toHaveAttribute("href", "/blog/featured");
  });

  it("loads the next page and hides the button once everything is shown", async () => {
    const user = userEvent.setup();
    render(<BlogStoriesBrowser tags={tags} stories={stories(eightStories)} />);

    await user.click(screen.getByRole("button", { name: "Load more stories" }));

    expect(screen.getByText("Showing 8 of 8 stories")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Load more stories" }),
    ).not.toBeInTheDocument();
  });

  it("filters stories and swaps the featured story when a chip is picked", async () => {
    const user = userEvent.setup();
    render(<BlogStoriesBrowser tags={tags} stories={stories(eightStories)} />);

    await user.click(screen.getByRole("button", { name: "Recipes" }));

    expect(screen.getByRole("button", { name: "Recipes" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("heading", { name: "Recipe of the week" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Showing 6 of 7 stories")).toBeInTheDocument();
    const grid = screen.getByRole("list");
    expect(within(grid).queryByText("Story 8")).not.toBeInTheDocument();
  });

  it("shows an empty state when a topic has no stories", async () => {
    const user = userEvent.setup();
    render(<BlogStoriesBrowser tags={tags} stories={stories(eightStories)} />);

    await user.click(screen.getByRole("button", { name: "Kitchen Tips" }));

    expect(
      screen.getByText("No stories in this topic yet. Check back soon."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/^Showing/)).not.toBeInTheDocument();
  });

  it("renders the story list without chips when the CMS sends no tags", () => {
    render(
      <BlogStoriesBrowser tags={[]} stories={stories([story(1, "Recipes")])} />,
    );

    expect(
      screen.queryByRole("group", { name: "Filter stories by topic" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Story 1" }),
    ).toBeInTheDocument();
  });
});
