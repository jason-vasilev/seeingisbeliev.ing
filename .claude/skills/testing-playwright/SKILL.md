---
name: testing-playwright
description: Test strategy for this static Astro site. Playwright end-to-end tests against the built site, axe accessibility scans, JSON-LD checks, link checks, keyboard and reduced-motion tests, and Vitest unit tests for pure helpers. Use when you write, change, run or review tests, or when you add a page type or a helper that needs one.
---

# Testing

Tests run against the built site, served by `astro preview`. The build is what visitors get: it has the Content Security Policy, the processed images and no drafts. `astro dev` has none of these, so a test that passes there proves little.

## What is tested where

| Layer | Tool | Covers |
| --- | --- | --- |
| Unit | Vitest, in `tests/unit/` | Pure functions in `src/lib/` (JSON-LD builders, reading time, related-post ranking, date and slug helpers) and the pure modules in `scripts/` that the gates rely on |
| Types and content | `npm run check`, `npm run build` | Props, schemas, broken imports, missing `alt` |
| End-to-end | Playwright | Each page type renders, navigation, skip link, keyboard, reduced motion, no console or policy errors |
| Accessibility | `@axe-core/playwright` | WCAG 2.1 A and AA rules on every page type, light and dark |
| Structured data | Playwright | Every JSON-LD block parses and has its required properties |
| Links | Playwright request API | Every internal link and asset answers 200 |
| Performance | Unlighthouse | See the `web-performance` skill |

The tools are installed. The scripts are in `package.json`: `npm run test` runs the unit tests, `npm run test:e2e` the browser tests.

## Layout

```text
src/lib/robots.ts            pure helper
tests/unit/robots.test.ts    its unit test
tests/e2e/site.spec.ts       every page: h1, title, metadata, policy, axe; skip link
tests/e2e/eyes.spec.ts       the eyes follow the pointer, and rest under reduced motion
tests/e2e/visited.spec.ts    a followed link turns plum; read from pixels, in the full Chromium
tests/e2e/schema.spec.ts     every page: the JSON-LD parses, its ids link up; posts match what the page shows
tests/e2e/links.spec.ts      every internal link, asset and anchor exists; no orphan page; the sitemap
tests/e2e/blog.spec.ts       summaries, covers, categories, tags, paging, related posts, the feed
src/lib/schema.ts, posts.ts  JSON-LD builders; sorting, paging and related posts
tests/unit/schema.test.ts, posts.test.ts   their unit tests
scripts/site-pages.mjs       lists the pages of the built site
tests/unit/site-pages.test.ts        its unit test
scripts/lighthouse-gate.mjs  the rules of the Lighthouse scan
tests/unit/lighthouse-gate.test.ts   its unit test
playwright.config.ts
vitest.config.ts
```

Those files exist. [reference/examples.md](reference/examples.md) shows the patterns behind them.

Unit tests go in `tests/unit/` and nowhere else. `vitest.config.ts` includes only that folder, so a test file beside its helper in `src/` never runs, and the run still passes.

## Which pages a test visits

`sitePages()` in `scripts/site-pages.mjs` reads `dist/` and returns every page as a path. `tests/e2e/site.spec.ts` loops over it, so a new page is tested with no change to a list. The Lighthouse scan uses the same function. It takes every `.html` file in `dist/` for a page: a file that is no page (a redirect stub, a verification file in `public/`) fails both gates until `sitePages()` gets an exception for it.

A test for one page type picks its page from that list by pattern, and fails if there is none. (Until the first post is published, this example fails, as it should.)

```ts
import { sitePages } from "../../scripts/site-pages.mjs";

const posts: string[] = sitePages().filter((path: string) => /^\/blog\/[^/]+\/$/.test(path));

test("the build has a post to test", () => {
  expect(posts.length).toBeGreaterThan(0);
});
```

Do not write a URL such as `/blog/example-post/` into a test. A draft is not in the build, so the page would be a 404.

## Configuration

Read `playwright.config.ts`; do not copy a config from elsewhere over it. Three things in it are deliberate:

- The server command is `npx astro preview --ignore-lock`. Without `--ignore-lock`, Astro moves the server to the background when a coding agent runs the tests, and Playwright reports that the server exited early. `npm run preview` fails the same way.
- The server serves `dist/` as it is. `npm run test:e2e` builds first, so it never tests an old `dist/`. `npx playwright test` alone does not build: use it only right after a build. CI runs it on the artifact of the `build` job.
- The port is not Astro's default, and `reuseExistingServer` is off, so the tests cannot run against a server that something else started.

## Rules for every test

- **Select like a user.** `getByRole`, `getByLabel`, `getByText`. No CSS class selectors, no XPath. If a role selector cannot find the element, the markup is probably the bug.
- **No sleeps.** Never `waitForTimeout`. Use web-first assertions (`await expect(locator).toBeVisible()`), which retry.
- **One behaviour per test**, named for what the user gets: "skip link moves focus to main".
- **Tests do not depend on each other** or on order.
- **Do not weaken a test to make it pass.** Fix the page, or report why the test is wrong.
- **A failing page is a finding.** Do not exclude a page or disable an axe rule without a written reason next to the exclusion.

## Smoke and policy errors

```ts
import { expect, test } from "@playwright/test";
import { sitePages } from "../../scripts/site-pages.mjs";

for (const path of sitePages()) {
  test(`${path} renders without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("pageerror", (error) => {
      errors.push(error.message);
    });

    await page.goto(path);

    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page).toHaveTitle(/.+/);
    expect(errors, "console, script or CSP errors").toEqual([]);
  });
}
```

A Content Security Policy violation is logged as a console error, so this test catches a blocked script or style. `tests/e2e/site.spec.ts` holds the full version of this test and of the scan below.

## Accessibility scan

```ts
import { AxeBuilder } from "@axe-core/playwright";

for (const path of sitePages()) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${path} has no axe violations (${colorScheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }
}
```

axe finds a part of all problems. The manual checks in `accessibility-wcag-aa` are still required.

## More examples

[reference/examples.md](reference/examples.md) has the specs for:

- keyboard: skip link, focus order, visible focus
- reduced motion: no view transition, no pointer effect
- JSON-LD: parse every block, assert required properties per type
- links: crawl internal links from the sitemap
- a Vitest unit test for a schema helper

## Unit tests with Vitest

Put logic in pure functions in `src/lib/` that take data and return data, and their tests in `tests/unit/`. Keep `astro:content` imports out of them, so that Vitest can load them with no Astro runtime. The component calls the helper; the test calls the helper with plain objects.

Test the edges: an empty list, one item, a missing optional field, a title with `</script>` or quotes in it, a date at a year boundary.

## Links

- Internal links and assets: test all of them. A broken internal link fails the build check.
- External links: check them in a separate, scheduled job that does not block a merge. Other sites fail for reasons that are not ours, and some block automated requests. Report failures; do not retry in a loop.

## Run

```sh
npm run test                          # unit tests
npm run test:e2e                      # builds, serves, tests
npx playwright test site --project=desktop   # one spec, on the dist/ that is there
npm run verify                        # lint, types, unit tests, secret-check tests, browser tests, secret scan of dist/
```

The first run on a machine needs browsers: `npx playwright install chromium`.

## When a test fails

1. Read the error and the trace. Reproduce it with the one test.
2. Decide: is the page wrong, or the test? Most often the page.
3. Fix the cause. Run the whole suite again.
4. If the test is flaky, find the race (a missing `await`, an assertion that does not retry). Do not add a retry or a wait to hide it.

## Report

State what ran (specs, projects, page count), what passed, what failed with the page and the reason, and what is not covered yet.
