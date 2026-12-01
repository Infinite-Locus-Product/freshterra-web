import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { mapBlogStoryContent } from "@/features/cms-content/blog-story-mapper";
import { blogStoryApiEntry } from "@/features/cms-content/blog-story.fixture";

import BlogStoryPageLayout, {
  STORY_UNAVAILABLE_NOTICE,
} from "./BlogStoryPageLayout";
import { SHARE_COPIED_LABEL } from "./BlogStoryShareActions";

const content = mapBlogStoryContent(blogStoryApiEntry, "x")!;

describe("BlogStoryPageLayout", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders the breadcrumb, header and every body block", () => {
    render(<BlogStoryPageLayout content={content} />);

    const crumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(crumb).toHaveTextContent("Journal/Seasonal Produce");
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute(
      "href",
      "/blog",
    );
    expect(
      screen.getByRole("heading", { level: 1, name: content.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Eight picks to put in your basket",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Carrots")).toBeInTheDocument();
    expect(
      screen.getByText("“Buy what the season is already offering.”"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Family enjoying a meal" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Serves 4\s+\|\s+25 minutes/)).toBeInTheDocument();
    expect(screen.getByText("Written by Team FreshTerra")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Keep Reading" }),
    ).toBeInTheDocument();
  });

  it("shows a notice instead of a blank page when the body is unreadable", () => {
    render(<BlogStoryPageLayout content={{ ...content, body: null }} />);

    expect(screen.getByText(STORY_UNAVAILABLE_NOTICE)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: content.title }),
    ).toBeInTheDocument();
  });

  it("copies the article link", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<BlogStoryPageLayout content={content} />);

    await user.click(screen.getByRole("button", { name: "Copy link" }));

    expect(writeText).toHaveBeenCalledWith(window.location.href);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: SHARE_COPIED_LABEL }),
      ).toBeInTheDocument(),
    );
  });

  it("opens the native share sheet when available", async () => {
    const user = userEvent.setup();
    const shareSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      value: shareSpy,
      configurable: true,
    });
    render(<BlogStoryPageLayout content={content} />);

    await user.click(screen.getByRole("button", { name: "Share" }));

    expect(shareSpy).toHaveBeenCalledWith({
      title: content.title,
      url: window.location.href,
    });
  });
});
