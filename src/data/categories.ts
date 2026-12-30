// Blog categories. A post has exactly one; tags are free and many.
// The order here is the order on the blog index.

export const CATEGORIES = [
  {
    slug: "aeo-seo",
    name: "AEO & SEO",
    description:
      "Answer engine optimisation, structured data and technical SEO: how to make a site easy for search engines and AI assistants to read and quote.",
  },
  {
    slug: "ai",
    name: "AI & agents",
    description: "Working with AI coding agents and language models, and where they go wrong.",
  },
  {
    slug: "performance",
    name: "Performance",
    description: "Making websites load fast: smaller bundles, lighter assets, better Core Web Vitals.",
  },
  {
    slug: "accessibility",
    name: "Accessibility",
    description: "Building websites that everyone can use, and meeting WCAG while doing it.",
  },
  {
    slug: "case-studies",
    name: "Case studies",
    description: "How individual projects were built, what went well and what I would change.",
  },
  {
    slug: "events",
    name: "Events & talks",
    description: "Notes from conferences, meetups and workshops.",
  },
  {
    slug: "career",
    name: "Career & community",
    description: "Mentoring, volunteering, communication and the working life of a developer.",
  },
] as const;

export type Category = (typeof CATEGORIES)[number];
export type CategorySlug = Category["slug"];

// Zod's enum needs a non-empty tuple, so the first slug is named.
const [first, ...rest] = CATEGORIES.map(({ slug }) => slug);
export const CATEGORY_SLUGS = [first!, ...rest] as [CategorySlug, ...CategorySlug[]];

export function getCategory(slug: CategorySlug): Category {
  const category = CATEGORIES.find((item) => item.slug === slug);
  if (!category) throw new Error(`Unknown category: ${slug}`);
  return category;
}
