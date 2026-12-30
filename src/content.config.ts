import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { CATEGORY_SLUGS } from "./data/categories";

// A tag is also a URL segment, so it is lower case with hyphens.
const tag = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lower case and hyphens, e.g. web-performance");

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string().max(70),
      /** For search results and link previews. */
      description: z.string().max(160),
      /** Two to four sentences that answer the title. Shown first on the page. */
      summary: z.string().min(40),
      /** Optional key points, shown under the summary. */
      takeaways: z.array(z.string()).default([]),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      category: z.enum(CATEGORY_SLUGS),
      tags: z.array(tag).default([]),
      cover: image().optional(),
      /** Required with a cover, unless the cover is pure decoration. */
      coverAlt: z.string().default(""),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
      /** True while the text is placeholder. See TODO.md. */
      placeholder: z.boolean().default(false),
    }),
});

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** `own` is a personal project; `client` is work done for an employer or agency. */
    kind: z.enum(["own", "client"]),
    client: z.string().optional(),
    agency: z.string().optional(),
    /** Shown to readers, for example "2019 to 2022". */
    period: z.string(),
    /** For sorting and structured data. */
    year: z.number().int(),
    role: z.string(),
    url: z.url().optional(),
    repo: z.url().optional(),
    stack: z.array(z.string()).default([]),
    /** The blog post about this project. */
    post: reference("blog"),
    featured: z.boolean().default(false),
    order: z.number().default(0),
    draft: z.boolean().default(false),
    placeholder: z.boolean().default(false),
  }),
});

export const collections = { blog, projects };
