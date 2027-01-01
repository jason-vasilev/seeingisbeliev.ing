# Regression playbook

Use this when a page falls under its budget. Work from the metric that lost points to the cause. Do not start with a list of generic tips.

## First, make it repeatable

1. Scan the one page: `npm run lighthouse -- /blog/some-post/`. It builds, serves and takes the median of three runs.
2. Read the page's report: `.unlighthouse/reports/blog/some-post/lighthouse.html`. The home page's report is `.unlighthouse/reports/lighthouse.html`.
3. Scan it once more. If the score moves by more than 3 points between runs, close other programs and scan again before you conclude anything.
4. Find the change that caused it: `git log --stat -- src/ astro.config.mjs package.json`. Check the last good commit if you have one.

## LCP is slow

Find the LCP element first. The Lighthouse report names it.

| Cause | How to tell | Fix |
| --- | --- | --- |
| LCP image is lazy | `<img loading="lazy">` on the LCP element | Add `priority` to that `<Image />` or `<Picture />` |
| LCP image is too large | File size over 150 KB, or its width is far above the rendered width | Fix `widths` and `sizes`; use `<Picture />` with AVIF |
| Wrong `sizes` | Phone downloads the largest candidate | Write `sizes` to match the layout |
| Two images marked `priority` | More than one `fetchpriority="high"` | Keep it on one image |
| LCP is a headline and the font is late | LCP element is text; font request starts late | Preload that one weight with `<Font preload>`; check the fallback |
| Render-blocking CSS grew | A large stylesheet in `<head>` | Remove unused rules; keep page-only rules in the component |
| A script blocks the parser | `<script>` without `type="module"` in `<head>` | Use a normal Astro `<script>`, which is a deferred module |

## CLS is above 0

The report lists the elements that moved. The element that moved is often the victim, not the cause; look at what loaded above it.

| Cause | Fix |
| --- | --- |
| Image without `width` and `height` | Use `astro:assets`; never write a bare `<img>` for content |
| Font swap changes line breaks | Tune `fallbacks`; keep `optimizedFallbacks` on |
| Content inserted by script after load | Reserve the space in CSS, or render it at build time |
| Animation of `top`, `left`, `width`, `height` or `margin` | Animate `transform` |
| An embed or iframe without a size | Give it `aspect-ratio` |

## TBT or INP is high

A static page should have almost no main-thread work. Any number here points at a script.

| Cause | Fix |
| --- | --- |
| Work on every `pointermove` or `scroll` event | Store the value in the handler; do the work once per frame in `requestAnimationFrame` |
| Layout read after a style write in a loop | Read all rectangles first, then write all styles |
| A listener on every item | One listener on the parent |
| Script runs for visitors who cannot see the effect | Check `prefers-reduced-motion` and pointer type first, then attach |
| A dependency was bundled into a client script | Remove it; write the few lines yourself |

## Speed Index or FCP is slow

| Cause | Fix |
| --- | --- |
| Too much CSS before first paint | Cut unused rules; check for a large inlined SVG repeated on the page |
| A font blocks text | `display: "swap"` |
| Large HTML | Look for an SVG or a JSON-LD block repeated many times; move repeated SVG to a `<symbol>` and `<use>` |
| A view transition delays the first frame | Shorten it; never wait on a transition to show content |

## Page weight grew

```sh
# Largest files in the build
find dist -type f -exec du -k {} + | sort -rn | head -20

# JavaScript shipped to the browser
find dist -name "*.js" -exec du -k {} + | sort -rn
```

Any JavaScript file you cannot explain is a finding. Any image over 300 KB is a finding.

## Report format

- Page and page type.
- Conditions: device, throttling, number of samples.
- Metric before and after.
- The cause, with the file and line.
- The fix, and the scan that proves it.
- What is still unverified.
