import {
  blogHeroClass,
  blogHeroDescriptionClass,
  blogHeroTaglineClass,
  blogHeroTitleClass,
  blogNewsletterCardClass,
  blogNewsletterCopyClass,
  blogNewsletterDescriptionClass,
  blogNewsletterHeadingClass,
  blogNewsletterSectionClass,
  blogPageClass,
  blogPageInnerClass,
} from "@/components/blog/blog-page";
import BlogNewsletterForm from "@/components/blog/BlogNewsletterForm";
import BlogStoriesBrowser from "@/components/blog/BlogStoriesBrowser";

import type { BlogPageContent } from "@/features/cms-content/blog-page-types";

type BlogPageLayoutProps = {
  content: BlogPageContent;
};

/** "The Freshterra Journal" — blog listing rendered from the CMS `blog` type. */
export default function BlogPageLayout({
  content,
}: Readonly<BlogPageLayoutProps>) {
  const { hero, newsletter } = content;

  return (
    <div className={blogPageClass}>
      <div className={blogPageInnerClass}>
        <header className={blogHeroClass}>
          <h1 className={blogHeroTitleClass}>{hero.title}</h1>
          {hero.tagline ? (
            <p className={blogHeroTaglineClass}>{hero.tagline}</p>
          ) : null}
          {hero.description ? (
            <p className={blogHeroDescriptionClass}>{hero.description}</p>
          ) : null}
        </header>

        <BlogStoriesBrowser tags={content.tags} stories={content.stories} />

        {newsletter ? (
          <section
            aria-labelledby="blog-newsletter-heading"
            className={blogNewsletterSectionClass}
          >
            <div className={blogNewsletterCardClass}>
              <div className={blogNewsletterCopyClass}>
                <h2
                  id="blog-newsletter-heading"
                  className={blogNewsletterHeadingClass}
                >
                  {newsletter.heading}
                </h2>
                {newsletter.description ? (
                  <p className={blogNewsletterDescriptionClass}>
                    {newsletter.description}
                  </p>
                ) : null}
              </div>
              <BlogNewsletterForm
                placeholder={newsletter.placeholder}
                ctaLabel={newsletter.ctaLabel}
              />
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
