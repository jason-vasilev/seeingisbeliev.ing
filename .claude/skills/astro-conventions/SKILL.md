---
name: astro-conventions
description: How code is written in this repo. Astro 7 static site, plain CSS with BEM, TypeScript strict, no UI framework. Use before you add or change a component, page, layout, content collection, image, font, script, style or page transition.
---

# Astro conventions

The site is static HTML built by Astro 7. There is no CMS, no UI framework, no Tailwind, no CSS preprocessor and no animation library. Read the file you are about to change and one sibling file before you write code. Match what is there.

This skill describes the site as it is built. If a file or token named here does not exist, say so in your report: either the skill or the code is out of date, and one of them must be corrected.

Check any Astro API against the installed package, not memory: types are in `node_modules/astro/dist/types/public/config.d.ts`, components in `node_modules/astro/components/`.

## Where things live

| Path | Holds |
| --- | --- |
| `src/pages/` | Routes. One file per page type. |
| `src/layouts/BaseLayout.astro` | `<html>`, `<head>`, skip link, header, `<main id="main">`, footer. |
| `src/components/` | One block per file, PascalCase file name. |
| `src/content.config.ts` | Collection schemas. The source of truth for frontmatter. |
| `src/content.ts` | `getPosts()`, `getProjects()`. Always read content through these, because they remove drafts from the built site. |
| `src/content/blog/`, `src/content/projects/` | Markdown content. |
| `src/consts.ts` | Site name, author, links, and the `launched` flag. |
| `src/lib/` | Pure helpers that take data and return data. Their unit tests are in `tests/unit/`. |
| `src/styles/global.css` | Design tokens, base element styles, a few `u-` utilities, page transition rules. |
| `src/scripts/` | Client TypeScript modules. A component loads one with `<script src="../scripts/eyes.ts"></script>`. |
| `src/assets/` | Images and font files that Astro must process. |
| `public/` | Files copied as they are (`favicon.svg`, `social-card.png`, and `count.js`, GoatCounter's page counter). Nothing here is optimised. `robots.txt` is not here: `src/pages/robots.txt.ts` builds it from `SITE.launched`. |

## Components

- Type the props with `interface Props`. Give defaults when you destructure.
- Use `import type` for types. No `any`. `tsconfig.json` extends `astro/tsconfigs/strict`.
- Write valid, closed HTML. Use the element that matches the meaning (`nav`, `article`, `time`, `ul`).
- One component owns one BEM block. Its styles live in its own `<style>` tag.

```astro
---
import type { CollectionEntry } from "astro:content";

interface Props {
  post: CollectionEntry<"blog">;
  headingLevel?: 2 | 3;
}

const { post, headingLevel = 2 } = Astro.props;
const Heading = `h${headingLevel}` as const;
---

<article class="post-card">
  <Heading class="post-card__title">
    <a class="post-card__link" href={`/blog/${post.id}/`}>{post.data.title}</a>
  </Heading>
</article>

<style>
  .post-card {
    padding-block: var(--space-5);
    border-top: 1px solid var(--color-line);
  }

  .post-card__title {
    margin: 0;
    font-family: var(--font-display);
  }
</style>
```

## CSS

- Class names are BEM: `block__element--modifier`. No element selectors or IDs in component styles. No nesting deeper than one level of meaning (`block__element`, never `block__a__b`).
- Colours, fonts, sizes, space and easing come from the custom properties in `src/styles/global.css` (`--color-*`, `--font-*`, `--text-*`, `--space-*`, `--ease-*`, `--duration-*`). Read that file for the current names. Add a token there before you use a new value twice. No hex colour and no loose `rem` gap in a component.
- Shared helpers are the few `u-` classes in `global.css` (`u-visually-hidden`, `u-wrap`, `u-label`). Do not add one for a single use.
- A component that takes `class` must also spread the rest of its props onto its root element, as `Icon.astro` does. Astro passes the caller's scope attribute there; without it the caller's styles for that class never match.
- Classes are for style. A script finds its elements through `data-` attributes.
- Colours use `light-dark()` so both schemes work. Check both when you add one.
- Markdown output cannot carry a scope attribute. Its styles are in `src/styles/prose.css`, under the `.prose` block, which the post page imports. Do not reach for `:global()` instead.
- Use logical properties (`margin-inline`, `padding-block`) and `rem`. State classes are modifiers (`site-header__link--active`), set with `class:list`.
- No `style=""` attributes and no `define:vars`. The Content Security Policy blocks inline style attributes.

## Content collections

Collections use the `glob` loader. Import `z` from `astro/zod`.

```ts
// src/content.config.ts
const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      cover: image().optional(),
      draft: z.boolean().default(false),
    }),
});
```

- The entry key is `entry.id`. There is no `slug`.
- Render with `const { Content } = await render(entry)` from `astro:content`.
- When you change a schema, update every reader of that field and the example content file.
- Zod drops unknown frontmatter keys without an error. A misspelt field name fails silently, so check the rendered page.

## Images

Use `<Image />` or `<Picture />` from `astro:assets` with a file imported from `src/assets/` (or an `image()` field). A missing `alt` stops the build.

```astro
---
import { Picture } from "astro:assets";
import portrait from "../assets/portrait.jpg";
---

<Picture
  src={portrait}
  alt="Portrait of the author at a desk"
  formats={["avif", "webp"]}
  widths={[320, 480, 640, 960]}
  sizes="(min-width: 48rem) 30rem, 90vw"
  priority
/>
```

- `priority` sets `loading="eager"`, `decoding="sync"` and `fetchpriority="high"`. The pages write `loading="eager" fetchpriority="high"` themselves, which leaves decoding to the browser. Either way, use it on one image per page: the largest one above the fold. Every other image is lazy by default.
- Astro writes `width` and `height` from the source file. Do not remove them.
- Never link a photo from `public/`. It ships at full size with its metadata.
- Sizes and budgets are in the `web-performance` skill.

## Fonts

The headline font is set in the `fonts` block of `astro.config.mjs`. Astro downloads the files at build time and serves them from this site, so a visitor never contacts a font host. Body text uses a system stack and loads no file.

```js
// astro.config.mjs
fonts: [
  {
    provider: fontProviders.fontsource(),
    name: "Libre Baskerville",
    cssVariable: "--font-baskerville",
    weights: [400],
    styles: ["normal", "italic"],
    subsets: ["latin"],
    formats: ["woff2"],
    fallbacks: ["Baskerville", "Georgia", "serif"],
  },
],
```

- `BaseLayout.astro` loads it with `<Font cssVariable="--font-baskerville" preload={[{ weight: 400, style: "normal" }]} />` from `astro:assets`.
- Components never use `--font-baskerville` directly. They use the tokens `--font-display`, `--font-body` and `--font-mono`.
- Each weight and style is one more file. Add one only when the design uses it, and preload only what the first screen shows.
- Astro builds a metric-matched fallback from `fallbacks`, which limits layout shift. Keep a generic family last.
- For a font file kept in the repo, use `fontProviders.local()` with `options.variants` and store the file in `src/assets/fonts/`, not `public/`.

## Client JavaScript

The default is none. Add a script only when HTML and CSS cannot do the job, and say why in a comment.

- Load it from a `<script>` tag in the component; put more than a few lines in a module in `src/scripts/` and load it with `<script src="...">`. Astro bundles it and adds its hash to the policy.
- No inline event handlers (`onclick="..."`); use `addEventListener`. No external scripts, no CDN, no `is:inline` unless there is no other way.
- Set styles from script with `element.style.setProperty()`. That is allowed. `setAttribute("style", ...)` is not.

## Content Security Policy

The site uses Astro's `security.csp`, which writes a `<meta http-equiv="content-security-policy">` tag with hashes for the scripts and styles Astro built. The installed types state these limits:

- `<ClientRouter />` does not work with it. Do not import from `astro:transitions`.
- Shiki does not work with it, because Shiki writes inline styles. The config sets `markdown.syntaxHighlight: "prism"`; the code theme is our own stylesheet. Do not switch back to Shiki.
- It is off in `npm run dev`. `npm run test:e2e` builds the site and fails on any console error, which includes a policy error, on every page.

See the `security-static-site` skill for the policy itself.

## Page transitions

The site uses native cross-document view transitions, in CSS only. The rules are at the end of `src/styles/global.css`. A browser without support does a normal page load.

```css
@view-transition {
  navigation: auto;
}

.site-header {
  view-transition-name: site-header;
}

@media (prefers-reduced-motion: reduce) {
  @view-transition {
    navigation: none;
  }
}
```

- Read the names already in use in `global.css` before you add one.
- A `view-transition-name` must be unique on a page. Two elements with the same name cancel the transition.
- The config sets `prefetch: { prefetchAll: true, defaultStrategy: "hover" }`, so every internal link is fetched when it is hovered or focused, and the transition starts at once. (`prefetch: true` alone would fetch only links that carry `data-astro-prefetch`.) It adds a small Astro script; do not add your own prefetch code.
- A name for one list item cannot come from a `style=""` attribute. Give static names to shared parts (logo, header, title), or set the name on the clicked link from a bundled script in a `pageswap` listener.
- A `pagereveal` listener can fire before a bundled module script runs. Prefer designs that need only `pageswap` on the old page and static names on the new page.

## Before you finish

Run `npm run verify`. It runs lint, the type check, the unit tests, the browser tests on a fresh build, and the secret scan of `dist/`. All must pass. Then follow the `code-standards` skill.
