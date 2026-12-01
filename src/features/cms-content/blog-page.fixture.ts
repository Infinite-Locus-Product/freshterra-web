import type { BlogContent } from "./blog-page-types";

/** Trimmed copy of the staging `GET /api/v1/content/single/blog` payload. */
export const blogApiEntry: BlogContent = {
  heading: "The Freshterra Journal",
  subheading: "Bringing freshness to your table",
  description: "Seasonal produce guides, easy family recipes.",
  subscription_section: {
    heading: "Fresh Stories, Delivered Weekly",
    subheading: "One email a week.",
    subscribe_cta: "Subscribe",
    subscribe_placeholder: "Enter your email address",
  },
  seo: [
    {
      id: 355,
      metaTitle: "blog",
      metaDescription: "a",
      canonicalPattern: null,
      ogImageUrl: null,
      canonicalUrl: null,
    },
  ],
  story_section: {
    heading: "Latest Stories",
    load_more_cta: "Load more stories",
    story_component: [
      {
        id: 7,
        tag: "Recipes",
        heading: "Five Weeknight Dinners",
        read_time: "Team Freshterra  |  Nov 20, 2026  |  5 mins read",
        image_web: "https://cdn.example.com/cover-7.png",
        image_mweb: null,
        description: "Simple, colourful and ready in under 30 minutes.",
      },
      {
        id: 9,
        tag: "Nutrition",
        heading: "Building a Balanced Breakfast",
        read_time: "Dr. Aanya Mehta  |  Nov 9, 2026  |  4 mins read",
        image_web: "https://cdn.example.com/cover-9.png",
        image_mweb: "https://cdn.example.com/cover-9-m.png",
        description: "Protein, fibre and slow carbs.",
      },
      { id: 99, tag: "Recipes", heading: "  ", description: "untitled" },
    ],
  },
  tag_section: {
    tags: [
      {
        id: 6,
        tag_name: "All",
        feature_tag: "Featured  ·  Seasonal Produce",
        heading: "What’s Fresh This Winter",
        description: "Carrots at their sweetest.",
        read_time: "Team Freshterra  |  Nov 23, 2026  |  6 mins read",
        read_story_cta: "Read The Story",
        image_web: "https://cdn.example.com/featured.png",
        image_mweb: null,
        story_web: null,
      },
      {
        id: 7,
        tag_name: "Recipes",
        heading: "Weeknight Recipes",
        read_story_cta: null,
        story_web: "blog/weeknight-recipes",
      },
      { id: 8, tag_name: "", heading: "orphan" },
    ],
  },
};
