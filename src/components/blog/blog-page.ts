/**
 * Figma "Blog Listing" tokens (desktop 13191:620, mWeb 13191:972).
 * Classes go mWeb-first; the desktop split layouts switch on at `lg`.
 */

/** Page surface — the design sits on flat white, not the marketing gray. */
export const blogPageClass = "bg-white-soft";

export const blogPageInnerClass = "mx-auto w-full max-w-content px-page";

/* ── Page title ─────────────────────────────────────────────────────────── */

export const blogHeroClass =
  "flex flex-col gap-2.5 pt-6 pb-4 md:gap-3 md:pt-14 md:pb-8";

/** H4 28/1 mWeb → H2 40/1.5 desktop (Playfair semibold). */
export const blogHeroTitleClass =
  "font-display text-text-primary text-[1.75rem] leading-none font-semibold md:text-[2.5rem] md:leading-[1.5]";

/** Handsome accent — 20/20 mWeb → 30/26 desktop. */
export const blogHeroTaglineClass =
  "font-handsome text-brand-500 text-[1.25rem] leading-5 font-bold md:text-[1.875rem] md:leading-[26px]";

export const blogHeroDescriptionClass =
  "text-text-secondary max-w-[40rem] font-sans text-sm leading-[1.2] tracking-[0.2px] md:text-base md:leading-[1.5]";

/* ── Tag chips ──────────────────────────────────────────────────────────── */

/**
 * mWeb scrolls the chips sideways (Figma "Category chips (scroll)"), bleeding
 * to the viewport edge; desktop wraps them in place.
 */
export const blogChipRowClass =
  "mx-[calc(var(--page-padding-x)*-1)] px-page scroll-px-page flex gap-3 overflow-x-auto pb-6 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-10 [&::-webkit-scrollbar]:hidden";

export const blogChipClass =
  "inline-flex shrink-0 items-center justify-center rounded-full border px-4 py-2.5 font-sans text-sm leading-4 font-medium whitespace-nowrap transition-colors focus-visible:ring-brand-500 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none";

export const blogChipIdleClass =
  "bg-white-soft border-gray-200 text-text-primary hover:border-brand-300";

export const blogChipActiveClass =
  "bg-brand-500 border-brand-500 text-white-soft";

/* ── Featured story ─────────────────────────────────────────────────────── */

export const blogFeaturedSectionClass = "pb-10 md:pb-[72px]";

export const blogFeaturedCardClass =
  "bg-surface-olive flex flex-col overflow-hidden rounded-[20px] lg:h-[480px] lg:flex-row";

/** 240px tall on mWeb; 680/1360 of the card on desktop. */
export const blogFeaturedCoverClass =
  "relative h-60 w-full shrink-0 lg:h-full lg:w-1/2";

export const blogFeaturedContentClass =
  "flex flex-col items-start gap-3 px-5 py-6 lg:min-w-0 lg:flex-1 lg:justify-center lg:gap-6 lg:px-14 lg:py-12";

/** Double spaces around "·" are authored in the CMS — keep them. */
export const blogFeaturedLabelClass =
  "bg-brand-500 text-white-soft rounded-full px-3 py-1 font-sans text-xs leading-4 font-bold whitespace-pre";

/** H5 20/1.3 semibold mWeb → H3 36/1.5 medium desktop. */
export const blogFeaturedTitleClass =
  "font-display text-text-primary text-[1.25rem] leading-[1.3] font-semibold lg:text-[2.25rem] lg:leading-[1.5] lg:font-medium";

export const blogFeaturedDescriptionClass =
  "text-text-secondary font-sans text-sm leading-[1.2] tracking-[0.2px] lg:text-base lg:leading-[1.5]";

/** h-40 / 14px mWeb → h-48 / 16px desktop; label carries an extra 8px inset. */
export const blogFeaturedCtaClass =
  "h-10 px-6 py-3 text-sm leading-4 lg:h-12 lg:px-7 lg:py-3.5 lg:text-base lg:leading-5";

/* ── Story meta (shared by featured + cards) ────────────────────────────── */

export const blogMetaClass =
  "text-text-secondary font-sans text-xs leading-[1.5] font-medium whitespace-pre-wrap";

/* ── Latest stories ─────────────────────────────────────────────────────── */

export const blogStoriesSectionClass =
  "flex flex-col gap-8 pb-10 md:gap-10 md:pb-[72px]";

/** Desktop header row is 100px tall in Figma (spacer frame). */
export const blogStoriesHeaderClass =
  "flex items-center justify-between gap-4 md:min-h-[100px]";

export const blogStoriesHeadingClass =
  "font-display text-text-primary text-[1.75rem] leading-none font-semibold md:text-[2.25rem] md:leading-[1.5] md:font-medium";

export const blogStoriesCountClass =
  "text-text-secondary hidden font-sans text-sm leading-[1.2] tracking-[0.2px] whitespace-nowrap md:block";

export const blogStoriesGridClass =
  "grid grid-cols-1 gap-8 sm:grid-cols-2 md:gap-x-8 md:gap-y-10 lg:grid-cols-3";

export const blogStoryCardClass = "flex flex-col gap-4";

export const blogStoryCoverClass =
  "bg-surface-olive relative h-60 w-full overflow-hidden rounded-[20px]";

export const blogStoryBodyClass = "flex flex-col items-start gap-2.5";

export const blogStoryTagClass =
  "bg-surface-olive text-brand-500 rounded-full px-2.5 py-1 font-sans text-xs leading-4 font-bold whitespace-nowrap";

export const blogStoryTitleClass =
  "font-display text-text-primary text-[1.25rem] leading-[1.3] font-semibold";

export const blogStoryDescriptionClass =
  "text-text-secondary font-sans text-sm leading-[1.2] tracking-[0.2px]";

export const blogEmptyClass =
  "text-text-secondary font-sans text-base leading-[1.5] tracking-[0.2px]";

export const blogLoadMoreRowClass = "flex justify-center";

export const blogLoadMoreClass =
  "border-brand-500 text-brand-500 hover:bg-brand-500/10 h-12 w-full border-[1.5px] bg-transparent px-7 py-3.5 text-base leading-5 md:w-auto";

/* ── Newsletter ─────────────────────────────────────────────────────────── */

export const blogNewsletterSectionClass = "pb-12 md:pb-20";

export const blogNewsletterCardClass =
  "bg-surface-olive flex flex-col gap-4 rounded-[20px] px-5 py-7 lg:flex-row lg:items-center lg:gap-12 lg:p-14";

export const blogNewsletterCopyClass =
  "flex flex-col gap-4 lg:min-w-0 lg:flex-1 lg:gap-3";

export const blogNewsletterHeadingClass =
  "font-display text-text-primary text-[1.75rem] leading-none font-semibold lg:text-[2.25rem] lg:leading-[1.5] lg:font-medium";

export const blogNewsletterDescriptionClass =
  "text-text-secondary font-sans text-sm leading-[1.2] tracking-[0.2px] lg:text-base lg:leading-[1.5]";

export const blogNewsletterFormClass =
  "flex flex-col gap-4 lg:shrink-0 lg:flex-row lg:items-start lg:gap-3";

/** Input + its validation message; the 360px desktop width lives here. */
export const blogNewsletterFieldClass =
  "flex w-full flex-col gap-1.5 lg:w-[360px]";

export const blogNewsletterInputClass =
  "text-text-primary placeholder:text-[#d2d5db] focus:border-brand-500 focus:ring-brand-500 h-12 w-full rounded-full border-[1.5px] border-gray-200 bg-gray-50 px-3 py-3 font-sans text-base leading-[1.5] tracking-[0.2px] focus:ring-1 focus:outline-none aria-invalid:border-red-600 aria-invalid:focus:border-red-600 aria-invalid:focus:ring-red-600";

export const blogNewsletterButtonClass =
  "h-12 w-full px-7 py-3.5 text-base leading-5 lg:w-auto";

/** Sits directly under the input, aligned with its text inset. */
export const blogNewsletterMessageClass =
  "px-3 font-sans text-sm leading-[1.2] tracking-[0.2px]";
