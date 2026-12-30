// The picture at the top of a post. A post may bring its own cover in its
// frontmatter; one without gets the drawing of its category, made by
// scripts/make-covers.mjs.
import type { ImageMetadata } from "astro";
import accessibility from "../assets/covers/accessibility.png";
import aeoSeo from "../assets/covers/aeo-seo.png";
import ai from "../assets/covers/ai.png";
import career from "../assets/covers/career.png";
import caseStudies from "../assets/covers/case-studies.png";
import events from "../assets/covers/events.png";
import performance from "../assets/covers/performance.png";
import type { CategorySlug } from "../data/categories";

export interface Cover {
  image: ImageMetadata;
  alt: string;
}

const EYES = "Drawing: a pair of wide-open eyes looking at";

const CATEGORY_COVERS: Record<CategorySlug, Cover> = {
  "aeo-seo": { image: aeoSeo, alt: `${EYES} a question in one speech bubble and its answer in another.` },
  ai: { image: ai, alt: `${EYES} three four-pointed sparks.` },
  performance: { image: performance, alt: `${EYES} a speed gauge with its needle near the fast end.` },
  accessibility: { image: accessibility, alt: `${EYES} a button with a dashed focus ring around it.` },
  "case-studies": { image: caseStudies, alt: `${EYES} a browser window with a page of text in it.` },
  events: { image: events, alt: `${EYES} a lectern with a microphone.` },
  career: { image: career, alt: `${EYES} a flight of steps with an arrow pointing up.` },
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
