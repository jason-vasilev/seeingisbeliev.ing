# Test examples

Copy the pattern, then change names and paths to match the real pages. A spec that visits every page takes the list from `sitePages()` in `scripts/site-pages.mjs`, which reads the built site. The links example starts from the sitemap instead, because it also proves that the sitemap is right.

## Keyboard

```ts
import { expect, test } from "@playwright/test";
import { sitePages } from "../../scripts/site-pages.mjs";

const pages: string[] = sitePages();

for (const path of pages) {
  test(`${path}: skip link is first and moves focus to main`, async ({ page }) => {
    await page.goto(path);
    await page.keyboard.press("Tab");

    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();

    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  });
}

test("every focusable element shows a focus ring", async ({ page }) => {
  await page.goto("/");
  const count = await page.locator("a[href], button, [tabindex='0']").count();

  for (let i = 0; i < count; i++) {
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const el = document.activeElement;
      return el ? getComputedStyle(el).outlineStyle : "none";
    });
    expect(outline, `stop ${i + 1} has no outline`).not.toBe("none");
  }
});

test("main navigation marks the current page", async ({ page }) => {
  await page.goto("/blog/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: "Blog" })).toHaveAttribute("aria-current", "page");
});
```

The second test uses a CSS selector only to count the stops. It finds elements by keyboard, as a user does.

## Reduced motion

```ts
test("reduced motion: no pointer effect and no view transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const mark = page.getByRole("link", { name: "Home" }).locator("svg");
  await page.mouse.move(400, 300);
  await page.mouse.move(10, 10);

  const look = await mark.evaluate((el) => (el as SVGElement).style.getPropertyValue("--look-x"));
  expect(look).toBe("");

  // The stylesheet must turn page transitions off inside the reduced-motion query.
  const turnedOff = await page.evaluate(() =>
    [...document.styleSheets]
      .flatMap((sheet) => [...sheet.cssRules])
      .filter((rule): rule is CSSMediaRule => rule instanceof CSSMediaRule)
      .filter((rule) => rule.conditionText.includes("prefers-reduced-motion"))
      .some((rule) =>
        [...rule.cssRules].some((inner) =>
          inner.cssText.replaceAll(/\s/g, "").includes("@view-transition{navigation:none"),
        ),
      ),
  );
  expect(turnedOff).toBe(true);
});
```

Change the property name and the selector to match the real mark. If the effect uses a class and not a custom property, assert on that. This test reads the stylesheet; it cannot see the transition itself, so also check by hand with reduced motion turned on in the operating system.

## JSON-LD

```ts
import { expect, test, type Page } from "@playwright/test";
import { sitePages } from "../../scripts/site-pages.mjs";

const pages: string[] = sitePages();

type Node = Record<string, unknown> & { "@type"?: string | string[]; "@id"?: string };

async function readGraph(page: Page): Promise<Node[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks.length, "one JSON-LD block per page").toBe(1);
  const data = JSON.parse(blocks[0]); // throws on invalid JSON
  expect(data["@context"]).toBe("https://schema.org");
  return data["@graph"] as Node[];
}

const types = (node: Node) => [node["@type"]].flat();
const find = (graph: Node[], type: string) => graph.find((node) => types(node).includes(type));

for (const path of pages) {
  test(`${path}: JSON-LD parses and ids are absolute and unique`, async ({ page }) => {
    await page.goto(path);
    const graph = await readGraph(page);
    const ids = graph.map((node) => node["@id"]).filter(Boolean) as string[];

    for (const id of ids) expect(id).toMatch(/^https:\/\//);
    expect(new Set(ids).size).toBe(ids.length);
    expect(find(graph, "WebSite")).toBeTruthy();
  });
}

// The first published post in the build. A draft is not built, so never
// write the URL of one post into a test.
const postPath = pages.find((path) => /^\/blog\/[^/]+\/$/.test(path));

test("post: BlogPosting has its required properties", async ({ page }) => {
  expect(postPath, "the build has a published post").toBeTruthy();
  await page.goto(postPath!);
  const graph = await readGraph(page);
  const post = find(graph, "BlogPosting");

  expect(post).toBeTruthy();
  // `image` is also required, but only when the post has a cover: see
  // schema-types.md in the aeo-structured-data skill.
  for (const key of ["headline", "datePublished", "author", "mainEntityOfPage"]) {
    expect(post, `BlogPosting.${key}`).toHaveProperty(key);
  }
  expect(String(post!.datePublished)).toMatch(/^\d{4}-\d{2}-\d{2}/);

  // What the schema says must match what the page shows.
  const h1 = await page.getByRole("heading", { level: 1 }).innerText();
  expect(post!.headline).toBe(h1);
  expect(find(graph, "BreadcrumbList")).toBeTruthy();
});
```

Add one such test for each page type with its own main node: `ProfilePage` on the about page, `CollectionPage` on category and tag pages, `Blog` on the blog index.

## Internal links and assets

```ts
import { expect, test } from "@playwright/test";

test("every internal link and asset answers 200", async ({ page, request, baseURL }) => {
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(urls.length).toBeGreaterThan(0);

  const seen = new Set<string>();
  const broken: string[] = [];

  for (const url of urls) {
    await page.goto(url);
    const found = await page
      .locator("a[href], img[src], link[href], script[src], source[srcset]")
      .evaluateAll((els) =>
        els.flatMap((el) => {
          const srcset = el.getAttribute("srcset");
          if (srcset) return srcset.split(",").map((part) => part.trim().split(" ")[0]);
          return [el.getAttribute("href") ?? el.getAttribute("src") ?? ""];
        }),
      );

    for (const raw of found) {
      const target = new URL(raw, new URL(url, baseURL));
      if (target.origin !== new URL(baseURL!).origin) continue; // external: separate job
      target.hash = "";
      if (seen.has(target.pathname)) continue;
      seen.add(target.pathname);

      const response = await request.get(target.pathname);
      if (response.status() !== 200) broken.push(`${url} -> ${target.pathname} (${response.status()})`);
    }
  }

  expect(broken).toEqual([]);
});
```

The sitemap lists the production host; the test keeps only the path and requests it from the preview server. Check that the sitemap file name matches what `@astrojs/sitemap` wrote to `dist/`.

To check anchor links, also assert that each `href="#id"` has an element with that `id` on the page.

## Vitest unit test

```ts
// tests/unit/schema.test.ts
import { describe, expect, it } from "vitest";
import { blogPosting, serialize } from "../../src/lib/schema";

const site = new URL("https://example.com");

describe("blogPosting", () => {
  it("builds absolute ids from the site URL", () => {
    const node = blogPosting(site, {
      id: "hello",
      title: "Hello",
      description: "A post.",
      date: new Date("2026-01-02"),
    });

    expect(node["@id"]).toBe("https://example.com/blog/hello/#article");
    expect(node.datePublished).toBe("2026-01-02");
  });

  it("leaves out the image when the post has no cover", () => {
    const node = blogPosting(site, { id: "a", title: "A", description: "B", date: new Date("2026-01-02") });
    expect(node).not.toHaveProperty("image");
  });

  it("leaves out dateModified when the post was never updated", () => {
    const node = blogPosting(site, { id: "a", title: "A", description: "B", date: new Date("2026-01-02") });
    expect(node).not.toHaveProperty("dateModified");
  });
});

describe("serialize", () => {
  it("escapes a closing script tag", () => {
    expect(serialize({ name: "</script><script>alert(1)" })).not.toContain("</script>");
  });
});
```

`vitest.config.ts` includes only `tests/unit/**/*.test.ts`. A test file anywhere else does not run, and the run still passes, so keep every unit test in that folder.
