/**
 * Figma "Blog Article" tokens (desktop 13191:778, mWeb 13191:1117).
 * mWeb-first; desktop values switch on at `md`.
 */

/* ── Breadcrumb ─────────────────────────────────────────────────────────── */

export const storyBreadcrumbClass =
  "flex flex-wrap items-center gap-2 pt-6 font-sans text-sm md:pt-10";

export const storyBreadcrumbLinkClass =
  "text-brand-500 leading-4 font-medium hover:underline focus-visible:underline focus-visible:outline-none";

export const storyBreadcrumbMutedClass =
  "text-text-secondary leading-[1.2] tracking-[0.2px]";

/* ── Header ─────────────────────────────────────────────────────────────── */

export const storyHeaderClass =
  "flex flex-col items-start gap-3 pt-5 pb-6 md:items-center md:gap-6 md:py-10 md:text-center";

export const storyTagClass =
  "bg-surface-olive text-brand-500 rounded-full px-3 py-1 font-sans text-xs leading-4 font-bold";

/** H4 28/1 mWeb → H2 40/1.5 desktop, 1040px measure. */
export const storyTitleClass =
  "font-display text-text-primary max-w-[65rem] text-[1.75rem] leading-none font-semibold md:text-[2.5rem] md:leading-[1.5]";

export const storyMetaClass =
  "text-text-secondary font-sans text-sm leading-[1.2] tracking-[0.2px] whitespace-pre-wrap";

/* ── Cover ──────────────────────────────────────────────────────────────── */

export const storyCoverWrapClass = "pb-8 md:pb-16";

export const storyCoverClass =
  "relative h-60 w-full overflow-hidden rounded-[20px] md:h-[560px]";

/* ── Body (720px column on desktop) ─────────────────────────────────────── */

export const storyBodyClass =
  "mx-auto flex w-full max-w-[45rem] flex-col gap-6 pb-14 md:gap-7 md:pb-[72px]";

export const storyParagraphClass =
  "text-text-primary font-sans text-base leading-[1.5] tracking-[0.2px]";

/** H5 20/1.3 mWeb → H4 28/1 desktop. */
export const storySectionTitleClass =
  "font-display text-text-primary text-[1.25rem] leading-[1.3] font-semibold md:text-[1.75rem] md:leading-none";

export const storySectionClass = "flex flex-col gap-6 md:gap-7";

export const storyPickListClass = "flex flex-col gap-3 md:gap-3.5";

export const storyPickItemClass = "flex items-start gap-3 md:gap-3.5";

export const storyPickBulletClass = "mt-0 h-[15px] w-1.5 shrink-0";

export const storyNoticeClass =
  "text-text-secondary bg-gray-50 rounded-[20px] p-6 font-sans text-base leading-[1.5] tracking-[0.2px]";

/* Pull quote */
export const storyQuoteClass =
  "bg-surface-olive flex flex-col gap-3 rounded-[20px] p-6 md:gap-4 md:p-10";

/** H6 18/1.3 mWeb → H5 20/1.3 desktop, brand green. */
export const storyQuoteTextClass =
  "font-display text-brand-500 text-lg leading-[1.3] font-semibold md:text-[1.25rem]";

export const storyCaptionClass =
  "text-text-secondary font-sans text-sm leading-[1.2] tracking-[0.2px]";

/* Figure */
export const storyFigureClass = "flex flex-col gap-2.5 md:gap-3";

export const storyFigureImageClass =
  "relative h-[220px] w-full overflow-hidden rounded-[20px] md:h-[400px]";

/* Recipe card */
export const storyRecipeClass =
  "bg-beige-100 flex flex-col gap-3.5 rounded-[20px] p-6 md:gap-4 md:p-10";

export const storyRecipeLabelClass =
  "text-brand-500 font-sans text-xs leading-4 font-bold";

export const storyRecipeTitleClass =
  "font-display text-text-primary text-[1.25rem] leading-[1.3] font-semibold md:text-[1.75rem] md:leading-none";

export const storyRecipeSubheadClass =
  "text-text-primary font-sans text-base leading-5 font-bold";

/* Divider + author/share */
export const storyDividerClass = "h-px w-full border-0 bg-gray-200";

export const storyAuthorRowClass =
  "flex flex-col items-start gap-4 md:flex-row md:items-center md:gap-6";

export const storyAuthorTextClass =
  "flex flex-col gap-4 md:min-w-0 md:flex-1 md:gap-1";

export const storyAuthorNameClass =
  "text-text-primary font-sans text-base leading-5 font-bold";

export const storyShareRowClass = "flex items-center gap-3 md:gap-6";

export const storyShareButtonClass = "h-10 px-6 py-3 text-sm leading-4";

export const storyShareOutlineClass =
  "border-brand-500 text-brand-500 hover:bg-brand-500/10 border-[1.5px] bg-transparent";

/* ── Keep reading ───────────────────────────────────────────────────────── */

export const storyKeepReadingClass =
  "bg-surface-olive pt-10 pb-12 md:pt-[72px] md:pb-20";

export const storyKeepReadingInnerClass =
  "mx-auto flex w-full max-w-content flex-col gap-7 px-page md:gap-10";

/** H4 28/1 semibold mWeb → H3 36/1.5 medium desktop. */
export const storyKeepReadingHeadingClass =
  "font-display text-text-primary text-[1.75rem] leading-none font-semibold md:text-[2.25rem] md:leading-[1.5] md:font-medium";

export const storyKeepReadingGridClass =
  "grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3";

/** mWeb shows two cards (Figma); the rest appear from `sm`. */
export const storyKeepReadingExtraClass = "hidden sm:block";
