---
name: aeo-structured-data
description: Answer engine optimisation for this site. The JSON-LD graph and its stable ids, typed schema helpers, answer-first page structure, semantic HTML, freshness dates, robots.txt, sitemap, RSS and llms.txt, and how to validate. Use when you add or change a page type, the head of the layout, structured data, post templates, or any crawler-facing file.
---

# AEO and structured data

Answer engines and search engines quote passages, not pages. They pick sources that state a clear answer early, name a real author, show dates and describe themselves in a way a machine can read. Structured data does not replace good content and does not guarantee a citation or a rich result. It removes doubt about who wrote what, when, and how pages relate.

Three rules come before everything else:

1. **Schema describes what the page shows.** Never mark up content that a visitor cannot see. Never add a type to win a feature.
2. **One JSON-LD block per page**, holding one `@graph`.
3. **Every node that is referenced has a stable `@id`**, and that id never changes once published.

## The graph

Ids are absolute URLs built from `Astro.site`. The same id means the same thing on every page.

| Node | `@id` | On which pages |
| --- | --- | --- |
| `WebSite` | `{site}/#website` | all |
| `Person` (the author) | `{site}/#person` | all, short form (name and profiles); a page adds the role, the city or the full profile only when it shows them |
| `WebPage` | `{page}#webpage` | all, except where a subtype below replaces it |
| `ProfilePage` | `{page}#webpage` | about |
| `Blog` | `{site}/blog/#blog` | blog index in full; each post in a short form |
| `BlogPosting` | `{page}#article` | each post |
| `BreadcrumbList` | `{page}#breadcrumb` | every page below the home page |
| `CollectionPage` | `{page}#webpage` | category and tag pages, projects index |
| `SoftwareSourceCode` or `CreativeWork` | `{site}/projects/#{project-id}` | projects page in full; the project's case study in a short form |
| `ItemList` | `{page}#list` | every page that lists posts or projects; the page's `mainEntity` points at it |
| `FAQPage` | `{page}#faq` | only a page that visibly shows questions with answers |

Nodes point at each other by id: `"author": { "@id": "{site}/#person" }`. Do not repeat the whole person inside every post.

Properties for each type, with full examples, are in [reference/schema-types.md](reference/schema-types.md).

## Build it from typed helpers

All JSON-LD comes from pure functions in `src/lib/schema.ts`. A page collects nodes and passes them to one component. No page writes JSON by hand.

```ts
// src/lib/schema.ts
export type SchemaNode = { "@type": string | string[]; "@id"?: string; [key: string]: unknown };

export const ids = (site: URL) => ({
  website: new URL("/#website", site).href,
  person: new URL("/#person", site).href,
  blog: new URL("/blog/#blog", site).href,
});

export function blogPosting(site: URL, post: PostInput): SchemaNode {
  const url = new URL(`/blog/${post.id}/`, site).href;
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    isPartOf: { "@id": ids(site).blog },
    headline: post.title,
    description: post.description,
    ...(post.summary && { abstract: post.summary }),
    datePublished: isoDate(post.date),
    dateModified: isoDate(post.updated ?? post.date),
    // `cover` is the built image: its URL from astro:assets, and its size.
    ...(post.cover && {
      image: {
        "@type": "ImageObject",
        url: new URL(post.cover.src, site).href,
        width: post.cover.width,
        height: post.cover.height,
      },
    }),
    author: { "@id": ids(site).person },
    publisher: { "@id": ids(site).person },
    inLanguage: SITE.locale,
  };
}

// Stops a title that holds "</script>" from closing the block.
export const serialize = (value: unknown) => JSON.stringify(value).replaceAll("<", "\\u003c");
```

A page builds its graph with `graph(...)` from `src/lib/schema.ts` and passes it to the layout as `schema`. `src/layouts/BaseLayout.astro` writes the one `<script type="application/ld+json">` and escapes `<`. There is no separate component for it.

- `PostInput` is the part of the frontmatter the helper needs (`id`, `title`, `description`, `date`, and the optional fields). `isoDate` returns `YYYY-MM-DD`.
- Helpers take plain data and return plain objects, so Vitest can test them.
- Leave a property out when there is no value. Never emit `""`, `null` or a placeholder.
- All URLs are absolute and use the production host from `Astro.site`.
- Dates are ISO 8601.
- Values come from the same source as the visible page (`src/consts.ts`, frontmatter). The headline in the schema equals the `<h1>`.

## Answer-first content

Each post template shows, in this order: title, dates, a summary block, then the body.

- **Summary block.** 2 to 4 sentences, or 3 to 5 short takeaways, that answer the question the post is about. It must make sense alone, with no "this post" or "as mentioned". The same text feeds `abstract`.
- **Question headings where they are natural.** "How do cross-document view transitions work?" beats "Overview". Do not force every heading into a question.
- **Answer directly under the heading.** The first one or two sentences give the answer; detail follows.
- **Define terms** in one plain sentence the first time: "A content collection is a folder of Markdown files that Astro checks against a schema."
- **Lists for steps, tables for comparisons.** They are easy to lift and easy to read.
- **Facts with sources and dates.** Link the source. Give the version of the tool.
- **One idea per paragraph.**

See the `blog-writing` skill for the writing itself.

## Semantic HTML

```html
<article class="post">
  <header class="post__header">
    <nav class="post__breadcrumb" aria-label="Breadcrumb">...</nav>
    <h1 class="post__title">How cross-document view transitions work</h1>
    <p class="post__meta">
      Published <time datetime="2026-11-02">2 November 2026</time>,
      updated <time datetime="2026-12-18">18 December 2026</time>
    </p>
  </header>
  <section class="post__summary" aria-labelledby="summary-title">
    <h2 class="post__summary-title" id="summary-title">Summary</h2>
    <p>...</p>
  </section>
  <div class="post__body">...</div>
  <footer class="post__footer">
    <nav class="post__related" aria-label="Related posts">...</nav>
  </footer>
</article>
```

- One `<article>` per post. Lists of posts are `<ul>` or `<ol>` of links, each with a `<time>`.
- The breadcrumb on the page matches `BreadcrumbList` item by item.
- Content is in the HTML at build time. Nothing that matters is added by script.

## Head metadata

Every page has: a unique `<title>`, a `<meta name="description">` of about 120 to 160 characters that answers "what is this page", a canonical URL, Open Graph `og:title`, `og:description`, `og:url`, `og:type`, `og:image` with width, height and alt, and `article:published_time` and `article:modified_time` on posts.

## Freshness

- `date` never changes after publication. `updated` changes only when the content changed in substance: a corrected fact, a new section, a new version. A typo fix or a rebuild is not an update.
- The visible "updated" date and `dateModified` always agree. A post with no `updated` gives its publication date as `dateModified`: the value is true, and Google asks for the property.
- The sitemap `lastmod` of a post follows the same value. `astro.config.mjs` reads it from the built page (`src/lib/sitemap.ts`). Other pages make no claim.
- A page with `noindex` stays out of the sitemap by the same reading. Today that is the 404 page and each tag page with one post, which repeats one row of the blog index. `tests/e2e/links.spec.ts` names these and fails if any other page is hidden.
- The Person node holds only the name and the profiles by default. A page adds the role, the city or the full profile only when it shows them (`personNode` in `src/lib/schema.ts`). A post shows a byline, so it adds the role.
- A reference to a node on another page is checked: `tests/e2e/schema.spec.ts` reads that page and fails if the id is not there. A post also carries a short Blog node and, for a case study, a short project node, so one page can be read alone.
- A tag's label comes from `tagLabel` in `src/lib/posts.ts`. Add a word to `TAG_WORDS` there when a new tag holds a name with capitals, such as an acronym. Labels, not slugs, go into `keywords`, `article:tag` and the feed.

## Crawler-facing files

| File | Rule |
| --- | --- |
| `/robots.txt` | Built by `src/pages/robots.txt.ts` from `SITE.launched` in `src/consts.ts`; the text is in `src/lib/robots.ts`. Do not add a `public/robots.txt`: the site would then have two sources for one URL. Blocks everything until launch. At launch: `User-agent: *`, `Allow: /`, and a `Sitemap:` line. Add a named group only for a deliberate exception, such as opting out of model training. Search crawlers, user-triggered fetchers and training crawlers have different names; a named group replaces the `*` rules for that crawler. |
| Sitemap | From `@astrojs/sitemap`. Holds only public, canonical pages. No drafts, no 404. |
| `/rss.xml` | Every published post, with title, description, date and absolute link. |
| `/llms.txt` | Built by `src/pages/llms.txt.ts` from the site's own facts and the posts. Optional. A short Markdown index: site name, one paragraph on who and what, then links to the main pages and best posts with one line each. It is an experimental proposal, not a standard, and no engine has confirmed that it uses it. It costs little; do not reorganise content for it. |

## Validate

The gate is local and automatic:

1. Unit tests for every helper in `src/lib/schema.ts`.
2. The Playwright JSON-LD spec (see `testing-playwright`): one block per page, valid JSON, absolute and unique ids, required properties per type, headline equals `<h1>`.
3. Every `{ "@id": ... }` reference points at a node that exists in the graph of that page or is a site-wide id.

After a deploy, a person checks one URL of each page type in the Schema.org validator (all types) and Google's Rich Results Test (only the features Google supports). Record the result. A type that Google shows no feature for, such as `FAQPage`, can still be valid Schema.org; a missing rich result there is not a bug.

## Do not

- Do not add `FAQPage`, `HowTo` or `Review` markup to a page that does not show that content.
- Do not invent ratings, awards, credentials, employers or dates.
- Do not list a `sameAs` profile that the author does not control.
- Do not use two blocks on one page or microdata next to JSON-LD.
- Do not hide the summary from visitors and keep it only for machines.
- Do not promise a citation, a ranking or a rich result in a report.
