import Link from "next/link";

import { blogPageClass, blogPageInnerClass } from "@/components/blog/blog-page";
import {
  storyAuthorNameClass,
  storyAuthorRowClass,
  storyAuthorTextClass,
  storyBodyClass,
  storyBreadcrumbClass,
  storyBreadcrumbLinkClass,
  storyBreadcrumbMutedClass,
  storyCaptionClass,
  storyCoverClass,
  storyCoverWrapClass,
  storyDividerClass,
  storyHeaderClass,
  storyKeepReadingClass,
  storyKeepReadingExtraClass,
  storyKeepReadingGridClass,
  storyKeepReadingHeadingClass,
  storyKeepReadingInnerClass,
  storyMetaClass,
  storyNoticeClass,
  storyParagraphClass,
  storyTagClass,
  storyTitleClass,
} from "@/components/blog/blog-story-page";
import BlogMedia from "@/components/blog/BlogMedia";
import BlogStoryBody from "@/components/blog/BlogStoryBody";
import BlogStoryCard from "@/components/blog/BlogStoryCard";
import BlogStoryShareActions from "@/components/blog/BlogStoryShareActions";

import type { BlogStoryPageContent } from "@/features/cms-content/blog-story-types";

const COVER_SIZES = "(max-width: 1439px) 100vw, 1360px";

export const STORY_UNAVAILABLE_NOTICE =
  "We're updating this story. Please check back shortly.";

/** Journal article page (`/blog/[slug]`). */
export default function BlogStoryPageLayout({
  content,
}: Readonly<{ content: BlogStoryPageContent }>) {
  const { body, keepReading } = content;

  return (
    <div className={blogPageClass}>
      <div className={blogPageInnerClass}>
        <nav aria-label="Breadcrumb" className={storyBreadcrumbClass}>
          <Link href="/blog" className={storyBreadcrumbLinkClass}>
            Journal
          </Link>
          {content.tag ? (
            <>
              <span aria-hidden="true" className={storyBreadcrumbMutedClass}>
                /
              </span>
              <span aria-current="page" className={storyBreadcrumbMutedClass}>
                {content.tag}
              </span>
            </>
          ) : null}
        </nav>

        <header className={storyHeaderClass}>
          {content.tag ? <p className={storyTagClass}>{content.tag}</p> : null}
          <h1 className={storyTitleClass}>{content.title}</h1>
          {content.meta ? (
            <p className={storyMetaClass}>{content.meta}</p>
          ) : null}
        </header>

        {content.cover ? (
          <div className={storyCoverWrapClass}>
            <div className={storyCoverClass}>
              <BlogMedia image={content.cover} sizes={COVER_SIZES} priority />
            </div>
          </div>
        ) : null}

        <article className={storyBodyClass}>
          {body ? (
            <>
              {body.intro ? (
                <p className={storyParagraphClass}>{body.intro}</p>
              ) : null}
              <BlogStoryBody blocks={body.blocks} />
              {body.footer ? (
                <>
                  <hr className={storyDividerClass} />
                  <div className={storyAuthorRowClass}>
                    <div className={storyAuthorTextClass}>
                      {body.footer.author ? (
                        <p className={storyAuthorNameClass}>
                          {body.footer.author}
                        </p>
                      ) : null}
                      {body.footer.description ? (
                        <p className={storyCaptionClass}>
                          {body.footer.description}
                        </p>
                      ) : null}
                    </div>
                    <BlogStoryShareActions
                      actions={body.footer.actions}
                      title={content.title}
                    />
                  </div>
                </>
              ) : null}
            </>
          ) : (
            <p className={storyNoticeClass}>{STORY_UNAVAILABLE_NOTICE}</p>
          )}
        </article>
      </div>

      {keepReading ? (
        <section
          aria-labelledby="story-keep-reading"
          className={storyKeepReadingClass}
        >
          <div className={storyKeepReadingInnerClass}>
            <h2
              id="story-keep-reading"
              className={storyKeepReadingHeadingClass}
            >
              {keepReading.heading}
            </h2>
            <ul className={storyKeepReadingGridClass}>
              {keepReading.items.map((story, index) => (
                <li
                  key={story.key}
                  className={
                    index >= 2 ? storyKeepReadingExtraClass : undefined
                  }
                >
                  <BlogStoryCard story={story} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </div>
  );
}
