---
name: web-performance
description: Performance budgets and rules for this static Astro site, and how to run and read Unlighthouse. Use when you add or change images, fonts, CSS, scripts or animations, when you set up or run a Lighthouse check, or when a performance score drops.
---

# Web performance

The target is a Lighthouse performance score of 100 on every page type, measured on the built site with mobile emulation. Measure before you change anything, and measure again after. A change without a before and after number is a guess.

## Budgets

These are the limits for one page. A page that breaks one needs a fix or a written reason.

| Item | Budget |
| --- | --- |
| Lighthouse performance (mobile, throttled) | 100 |
| Largest Contentful Paint | under 1.8 s in the lab (2.5 s is the "good" limit) |
| Cumulative Layout Shift | 0, never above 0.05 |
| Total Blocking Time | under 50 ms |
| Interaction to Next Paint | under 200 ms |
| HTML document | under 50 KB compressed |
| CSS, all files | under 30 KB compressed |
| JavaScript, all files | under 15 KB compressed. Article pages aim for 0. |
| Font files | at most 2 preloaded, under 100 KB in total |
| LCP image | under 150 KB at the size the phone downloads |
| Requests to another origin while the page loads | 0 (the page count to GoatCounter is sent after load, and not from localhost) |

## Images

All content images go through `astro:assets`. See `astro-conventions` for the component rules.

```astro
<Picture
  src={cover}
  alt={coverAlt}
  formats={["avif", "webp"]}
  widths={[400, 640, 800, 1200]}
  sizes="(min-width: 48rem) 44rem, 100vw"
  priority
/>
```

- **Formats.** AVIF first, WebP second, then the `<img>` fallback. `<Picture />` writes all three. The fallback keeps the source format for a JPEG, GIF or SVG source and is a PNG for any other, so keep photo sources as JPEG.
- **Dimensions.** Every `<img>` has `width` and `height`. Astro adds them from the source. This is what keeps CLS at 0.
- **The LCP image.** One image per page gets `priority` (eager, `fetchpriority="high"`). It is the largest image in the first screen. On a page whose largest first-screen element is text, no image gets it.
- **Everything else** is lazy. That is the default; do not add `loading="eager"` elsewhere.
- **`widths` and `sizes`.** List the widths the layout really uses, up to 2 times the largest rendered width. `sizes` must describe the real layout. A wrong `sizes` makes a phone download the desktop file.
- **Source files.** Keep a source at about 2 times the largest rendered width. A 6000 px camera file only slows the build.
- **SVG.** Inline small marks and icons in the component. Remove editor metadata and round coordinates to 1 or 2 decimals.
- **No images in CSS** for content. A CSS background cannot be lazy, responsive or described.

## Fonts

- Body text uses the system stack. It costs nothing.
- The headline font is WOFF2, fetched at build time by Astro's `fonts` config and served from this site.
- Load only the weights and styles the design uses. Each one is a file.
- Preload only the weight used in the first screen: `<Font cssVariable="--font-baskerville" preload={[{ weight: 400, style: "normal" }]} />`.
- Keep `display: "swap"` (the default) and a `fallbacks` list that ends in a generic family. Astro builds a size-adjusted fallback from it, so the swap moves nothing.
- If a headline shifts when the font arrives, fix the fallback. Do not hide the text.

## CSS

- Component styles are scoped and small. Shared rules go in `global.css` once.
- Animate only `transform` and `opacity`. Never `transition: all`; name the property.
- Do not leave `will-change` on an element. Add it only if a measured animation needs it.
- Use `content-visibility: auto` with `contain-intrinsic-size` on long sections far below the fold, such as a long list of posts.
- View transitions are CSS only. Keep them within the time limits in the `frontend-design` skill.

## JavaScript

- The default is zero. Each script must justify itself.
- One listener per event type on `window` or `document`, marked `{ passive: true }` for pointer and scroll events.
- Do the work inside `requestAnimationFrame`, at most once per frame. Read layout first, then write styles.
- Start no work for visitors who will not see it: check `prefers-reduced-motion` and `(hover: hover) and (pointer: fine)` before you attach a pointer listener.
- No embeds, web fonts or widgets from another origin. The page counter (`public/count.js`, about 9 KB before compression, loaded `async`) is the one script the owner added for analytics; count it in the budget.
- Astro's `prefetch` is on for all internal links (`prefetchAll: true`) with the `hover` strategy: it fetches a page when its link is hovered or focused. Count its script in the budget. Do not change the strategy to `load`, which fetches every link as soon as the page opens.

## Run Unlighthouse

Unlighthouse scans pages with Lighthouse. It is installed, and its settings are in `unlighthouse.config.ts`. Read that file; do not copy settings from elsewhere over it.

```sh
npm run lighthouse                    # builds, then scans every page
npm run lighthouse -- --sample        # at most two pages of each template: faster
npm run lighthouse -- /blog/a-post/   # only the pages you name
```

`npm run lighthouse` builds the site and runs `scripts/lighthouse.mjs`. The script serves `dist/` on its own port and stops that server at the end, so start no server yourself. Do not call `unlighthouse-ci` by hand: on its own it passes a page it never measured.

- The script lists every HTML page in `dist/`, scans them, and fails unless each one scores 100 in all four categories. A page with no result fails. A page below 100 is measured once more, because a shared machine can cost a point; the table then shows both results. When more than five pages fail there is no second try: that is no noise.
- Conditions: mobile, Lighthouse's own simulated throttling (slow 4G, processor four times slower), one page at a time. A scan of the whole site runs each page once, and a page below 100 again with the median of three. A page you name gets the median of three from the start. These match Chrome's Lighthouse panel and PageSpeed Insights.
- The scan is always of the built site, never of `npm run dev`. The dev server ships unminified code and no Content Security Policy.
- The printed table is the full record: the four scores (0 to 100), LCP, CLS and TBT for each page. `.unlighthouse/summary.json` holds the same results for every page, `null` for a page that was not measured, and the verdict (`passed`, `failing`). The other files in `.unlighthouse/` come from the last scan only, so after a second try they cover only the pages measured twice. A page's full report lies under `.unlighthouse/reports/` at the page's own path: `reports/blog/a-post/lighthouse.html`, `reports/404/lighthouse.html`, and `reports/lighthouse.html` for the home page. The folder is not in git.
- The full scan takes about ten seconds a page. Run it in the background, and scan single pages by path while you work on a fault. An argument the script does not know stops it.
- Unlighthouse needs Chrome. It uses the installed one; on a machine with none it downloads its own at run time.
- Some pages turn crawlers away on purpose: every page until launch (`robots.txt`), and after it the 404 page and each tag page with one post (`noindex`). The config therefore skips the one audit that checks this (`is-crawlable`). `tests/e2e/links.spec.ts` holds that rule instead: it names the pages that may be hidden and fails if any other page is. Every other SEO audit counts: an SEO score under 100 is a real fault.
- The rule that decides a pass is in `scripts/lighthouse-gate.mjs`, with tests in `tests/unit/lighthouse-gate.test.ts`. Change them together.

## Read the result

1. Read the table that `npm run lighthouse` prints. List every page with a score under 100.
2. Group them by page type (home, blog index, post, project, tag). A fault in a layout shows on every page of that type.
3. For one page of each failing type, scan it alone (`npm run lighthouse -- <path>`), open its report under `.unlighthouse/reports/` and read the metric that lost points: LCP, TBT, CLS, Speed Index or FCP.
4. Find the cause with [the regression playbook](reference/regression-playbook.md). Fix the cause in the shared component, not in one page.
5. Scan again. Report the scores before and after, and the conditions (device, throttling, samples).

## What GitHub Pages decides for us

GitHub Pages serves every file with a short cache lifetime and its own compression. We cannot set cache or other response headers. Lighthouse lists this as a cache insight; it does not lower the score. Do not try to fix it with a service worker.

## Limits of the number

A lab score of 100 does not prove that real visitors get a fast page, and one run is not a measurement. Use 3 samples, name the conditions and report honestly when a score moves between runs.
