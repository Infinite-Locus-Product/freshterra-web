"use client";

import { useState, type ReactNode } from "react";

import Link from "next/link";

import { cn } from "@/lib/utils/cn";

import {
  blogChipActiveClass,
  blogChipClass,
  blogChipIdleClass,
  blogChipRowClass,
  blogEmptyClass,
  blogFeaturedCardClass,
  blogFeaturedContentClass,
  blogFeaturedCoverClass,
  blogFeaturedCtaClass,
  blogFeaturedDescriptionClass,
  blogFeaturedLabelClass,
  blogFeaturedSectionClass,
  blogFeaturedTitleClass,
  blogLoadMoreClass,
  blogLoadMoreRowClass,
  blogMetaClass,
  blogStoriesCountClass,
  blogStoriesGridClass,
  blogStoriesHeaderClass,
  blogStoriesHeadingClass,
  blogStoriesSectionClass,
} from "@/components/blog/blog-page";
import BlogMedia from "@/components/blog/BlogMedia";
import BlogStoryCard from "@/components/blog/BlogStoryCard";
import { Button } from "@/components/ui/Button";

import { filterStoriesByTag } from "@/features/cms-content/blog-page-mapper";
import type {
  BlogFeaturedStory,
  BlogPageContent,
} from "@/features/cms-content/blog-page-types";

/** Figma shows two rows of three before "Load more stories". */
export const BLOG_STORIES_PAGE_SIZE = 6;

const FEATURED_SIZES = "(max-width: 1023px) 100vw, 50vw";

type BlogStoriesBrowserProps = {
  tags: BlogPageContent["tags"];
  stories: BlogPageContent["stories"];
};

/**
 * Tag chips, the featured story for the selected tag, and the filtered story
 * grid with client-side "Load more". All data arrives from the server in one
 * CMS payload, so switching tags never refetches.
 */
export default function BlogStoriesBrowser({
  tags,
  stories,
}: Readonly<BlogStoriesBrowserProps>) {
  const [selectedKey, setSelectedKey] = useState(tags[0]?.key);
  const [visibleCount, setVisibleCount] = useState(BLOG_STORIES_PAGE_SIZE);

  const selectedTag = tags.find((tag) => tag.key === selectedKey) ?? tags[0];
  const filtered = filterStoriesByTag(stories.items, selectedTag);
  const visible = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > visible.length;

  function selectTag(key: string) {
    setSelectedKey(key);
    setVisibleCount(BLOG_STORIES_PAGE_SIZE);
  }

  return (
    <>
      {tags.length > 0 ? (
        <div
          role="group"
          aria-label="Filter stories by topic"
          className={blogChipRowClass}
        >
          {tags.map((tag) => {
            const isActive = tag.key === selectedTag?.key;
            return (
              <button
                key={tag.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => selectTag(tag.key)}
                className={cn(
                  blogChipClass,
                  isActive ? blogChipActiveClass : blogChipIdleClass,
                )}
              >
                {tag.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {selectedTag?.featured ? (
        <section
          aria-label="Featured story"
          className={blogFeaturedSectionClass}
        >
          <FeaturedStoryCard story={selectedTag.featured} />
        </section>
      ) : null}

      <section
        aria-labelledby="blog-latest-stories"
        className={blogStoriesSectionClass}
      >
        <div className={blogStoriesHeaderClass}>
          <h2 id="blog-latest-stories" className={blogStoriesHeadingClass}>
            {stories.heading}
          </h2>
          {filtered.length > 0 ? (
            <p className={blogStoriesCountClass} aria-live="polite">
              Showing {visible.length} of {filtered.length}{" "}
              {filtered.length === 1 ? "story" : "stories"}
            </p>
          ) : null}
        </div>

        {visible.length > 0 ? (
          <ul className={blogStoriesGridClass}>
            {visible.map((story) => (
              <li key={story.key}>
                <BlogStoryCard story={story} />
              </li>
            ))}
          </ul>
        ) : (
          <p className={blogEmptyClass}>
            No stories in this topic yet. Check back soon.
          </p>
        )}

        {hasMore ? (
          <div className={blogLoadMoreRowClass}>
            <Button
              variant="ghost"
              size="md"
              caps={false}
              onClick={() =>
                setVisibleCount((count) => count + BLOG_STORIES_PAGE_SIZE)
              }
              className={blogLoadMoreClass}
            >
              {stories.loadMoreLabel}
            </Button>
          </div>
        ) : null}
      </section>
    </>
  );
}

function FeaturedStoryCard({ story }: Readonly<{ story: BlogFeaturedStory }>) {
  return (
    <article className={blogFeaturedCardClass}>
      {story.image ? (
        <div className={blogFeaturedCoverClass}>
          <BlogMedia image={story.image} sizes={FEATURED_SIZES} priority />
        </div>
      ) : null}
      <div className={blogFeaturedContentClass}>
        {story.label ? (
          <p className={blogFeaturedLabelClass}>{story.label}</p>
        ) : null}
        <h2 className={blogFeaturedTitleClass}>{story.title}</h2>
        {story.description ? (
          <p className={blogFeaturedDescriptionClass}>{story.description}</p>
        ) : null}
        {story.meta ? <p className={blogMetaClass}>{story.meta}</p> : null}
        {story.cta ? (
          <Button
            asChild
            size="md"
            caps={false}
            className={blogFeaturedCtaClass}
          >
            <StoryLink href={story.cta.href}>{story.cta.label}</StoryLink>
          </Button>
        ) : null}
      </div>
    </article>
  );
}

type StoryLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
};

/** Absolute CMS URLs render a plain anchor; site paths go through `next/link`. */
function StoryLink({ href, className, children }: Readonly<StoryLinkProps>) {
  if (/^https?:\/\//i.test(href)) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
