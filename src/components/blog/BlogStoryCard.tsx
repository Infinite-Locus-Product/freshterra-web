import {
  blogMetaClass,
  blogStoryBodyClass,
  blogStoryCardClass,
  blogStoryCoverClass,
  blogStoryDescriptionClass,
  blogStoryTagClass,
  blogStoryTitleClass,
} from "@/components/blog/blog-page";
import BlogMedia from "@/components/blog/BlogMedia";

import type { BlogStory } from "@/features/cms-content/blog-page-types";

const STORY_SIZES = "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw";

/**
 * Journal story card (Figma "Blog Card"). Shared by the listing grid and the
 * article's "Keep reading" row.
 */
export default function BlogStoryCard({
  story,
}: Readonly<{ story: BlogStory }>) {
  return (
    <article className={blogStoryCardClass}>
      <div className={blogStoryCoverClass}>
        {story.image ? (
          <BlogMedia image={story.image} sizes={STORY_SIZES} />
        ) : null}
      </div>
      <div className={blogStoryBodyClass}>
        {story.tag ? <p className={blogStoryTagClass}>{story.tag}</p> : null}
        <h3 className={blogStoryTitleClass}>{story.title}</h3>
        {story.description ? (
          <p className={blogStoryDescriptionClass}>{story.description}</p>
        ) : null}
        {story.meta ? <p className={blogMetaClass}>{story.meta}</p> : null}
      </div>
    </article>
  );
}
