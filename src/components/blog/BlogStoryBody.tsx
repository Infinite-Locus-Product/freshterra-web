import Image from "next/image";

import {
  storyCaptionClass,
  storyFigureClass,
  storyFigureImageClass,
  storyParagraphClass,
  storyPickBulletClass,
  storyPickItemClass,
  storyPickListClass,
  storyQuoteClass,
  storyQuoteTextClass,
  storyRecipeClass,
  storyRecipeLabelClass,
  storyRecipeSubheadClass,
  storyRecipeTitleClass,
  storySectionClass,
  storySectionTitleClass,
} from "@/components/blog/blog-story-page";

import type {
  StoryBlock,
  StoryImageBlock,
  StoryQuoteBlock,
  StoryRecipeBlock,
  StorySectionBlock,
} from "@/features/cms-content/blog-story-types";

const FIGURE_SIZES = "(max-width: 767px) 100vw, 720px";

/** Renders the parsed article blocks in CMS order. */
export default function BlogStoryBody({
  blocks,
}: Readonly<{ blocks: StoryBlock[] }>) {
  return (
    <>
      {blocks.map((block) => {
        switch (block.kind) {
          case "section":
            return <SectionBlock key={block.key} block={block} />;
          case "quote":
            return <QuoteBlock key={block.key} block={block} />;
          case "image":
            return <FigureBlock key={block.key} block={block} />;
          case "recipe":
            return <RecipeBlock key={block.key} block={block} />;
        }
      })}
    </>
  );
}

function SectionBlock({ block }: Readonly<{ block: StorySectionBlock }>) {
  return (
    <section className={storySectionClass}>
      {block.title ? (
        <h2 className={storySectionTitleClass}>{block.title}</h2>
      ) : null}
      {block.paragraphs.map((paragraph, index) => (
        <p key={index} className={storyParagraphClass}>
          {paragraph}
        </p>
      ))}
      {block.items.length > 0 ? (
        <ul className={storyPickListClass}>
          {block.items.map((item, index) => (
            <li key={index} className={storyPickItemClass}>
              <Image
                src="/images/blog/bullet.svg"
                alt=""
                width={6}
                height={15}
                className={storyPickBulletClass}
              />
              <p className={storyParagraphClass}>
                {item.title ? <strong>{item.title}</strong> : null}
                {item.title && item.description ? " — " : null}
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

/** Wraps the quote in curly quotes unless the editor already added them. */
function withQuoteMarks(text: string): string {
  return /^["“]/.test(text) ? text : `“${text}”`;
}

function QuoteBlock({ block }: Readonly<{ block: StoryQuoteBlock }>) {
  return (
    <figure className={storyQuoteClass}>
      <blockquote className={storyQuoteTextClass}>
        {withQuoteMarks(block.text)}
      </blockquote>
      {block.attribution ? (
        <figcaption className={storyCaptionClass}>
          {block.attribution}
        </figcaption>
      ) : null}
    </figure>
  );
}

function FigureBlock({ block }: Readonly<{ block: StoryImageBlock }>) {
  return (
    <figure className={storyFigureClass}>
      <div className={storyFigureImageClass}>
        <Image
          src={block.src}
          alt={block.alt}
          fill
          sizes={FIGURE_SIZES}
          className="object-cover"
        />
      </div>
      {block.caption ? (
        <figcaption className={storyCaptionClass}>{block.caption}</figcaption>
      ) : null}
    </figure>
  );
}

function RecipeBlock({ block }: Readonly<{ block: StoryRecipeBlock }>) {
  return (
    <aside aria-label={block.title} className={storyRecipeClass}>
      {block.label ? (
        <p className={storyRecipeLabelClass}>{block.label}</p>
      ) : null}
      <h2 className={storyRecipeTitleClass}>{block.title}</h2>
      {block.meta ? (
        <p className={`${storyCaptionClass} whitespace-pre-wrap`}>
          {block.meta}
        </p>
      ) : null}
      {block.ingredients.length > 0 ? (
        <>
          <h3 className={storyRecipeSubheadClass}>Ingredients</h3>
          <ul>
            {block.ingredients.map((ingredient, index) => (
              <li key={index} className={storyParagraphClass}>
                {ingredient}
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {block.method ? (
        <>
          <h3 className={storyRecipeSubheadClass}>Method</h3>
          <p className={storyParagraphClass}>{block.method}</p>
        </>
      ) : null}
    </aside>
  );
}
