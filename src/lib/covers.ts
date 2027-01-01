// The picture at the top of a post. A post may bring its own cover in its
// frontmatter; one without gets the drawing of its category, made by
// scripts/make-covers.mjs.
import type { ImageMetadata } from "astro";
import accessibilityDark from "../assets/covers/accessibility-dark.png";
import accessibility from "../assets/covers/accessibility.png";
import aeoSeoDark from "../assets/covers/aeo-seo-dark.png";
import aeoSeo from "../assets/covers/aeo-seo.png";
import aiDark from "../assets/covers/ai-dark.png";
import ai from "../assets/covers/ai.png";
import careerDark from "../assets/covers/career-dark.png";
import career from "../assets/covers/career.png";
import caseStudiesDark from "../assets/covers/case-studies-dark.png";
import caseStudies from "../assets/covers/case-studies.png";
import eventsDark from "../assets/covers/events-dark.png";
import events from "../assets/covers/events.png";
import performanceDark from "../assets/covers/performance-dark.png";
import performance from "../assets/covers/performance.png";
import type { CategorySlug } from "../data/categories";

export interface Cover {
  image: ImageMetadata;
  /** The same picture on dark paper. A drawing has one; a photograph does not. */
  dark?: ImageMetadata;
  alt: string;
}

const EYES = "Drawing: a pair of wide-open eyes looking at";

const CATEGORY_COVERS: Record<CategorySlug, Cover> = {
  "aeo-seo": {
    image: aeoSeo,
    dark: aeoSeoDark,
    alt: `${EYES} a question in one speech bubble and its answer in another.`,
  },
  ai: { image: ai, dark: aiDark, alt: `${EYES} three four-pointed sparks.` },
  performance: {
    image: performance,
    dark: performanceDark,
    alt: `${EYES} a speed gauge with its needle near the fast end.`,
  },
  accessibility: {
    image: accessibility,
    dark: accessibilityDark,
    alt: `${EYES} a button with a dashed focus ring around it.`,
  },
  "case-studies": {
    image: caseStudies,
    dark: caseStudiesDark,
    alt: `${EYES} a browser window with a page of text in it.`,
  },
  events: { image: events, dark: eventsDark, alt: `${EYES} a lectern with a microphone.` },
  career: {
    image: career,
    dark: careerDark,
    alt: `${EYES} a flight of steps with an arrow pointing up.`,
  },
};

interface PostCoverInput {
  category: CategorySlug;
  cover?: ImageMetadata | undefined;
  coverAlt: string;
}

/** The post's own cover, or the drawing of its category. */
export function coverFor({ category, cover, coverAlt }: PostCoverInput): Cover {
  return cover ? { image: cover, alt: coverAlt } : CATEGORY_COVERS[category];
}
