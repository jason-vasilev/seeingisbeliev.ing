import { expect, test } from "@playwright/test";
import { sitePages } from "../../scripts/site-pages.mjs";

const pages: string[] = sitePages();

test("every internal link and asset on every page exists", async ({ page, request }) => {
  test.slow();
  const targets = new Map<string, string>(); // address -> the first page that names it
  const anchors: { from: string; path: string; id: string }[] = [];

  for (const path of pages) {
    await page.goto(path);
    const found = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a[href], link[href], img[src], script[src], source[srcset], img[srcset]")].flatMap(
        (element) => {
          const single = element.getAttribute("href") ?? element.getAttribute("src");
          const set = (element.getAttribute("srcset") ?? "").split(",").map((part) => part.trim().split(/\s+/)[0]!);
          return [single, ...set].filter((value): value is string => Boolean(value)).map((value) => new URL(value, location.href).href);
        },
      ),
    );
    for (const address of found) {
      const url = new URL(address);
      if (url.origin !== new URL(page.url()).origin) continue;
      if (!targets.has(url.pathname)) targets.set(url.pathname, path);
      if (url.hash.length > 1) anchors.push({ from: path, path: url.pathname, id: decodeURIComponent(url.hash.slice(1)) });
    }
  }

  const broken: string[] = [];
  for (const [target, from] of targets) {
    const response = await request.get(target);
    if (response.status() !== 200) broken.push(`${from} -> ${target} (${response.status()})`);
  }
  expect(broken).toEqual([]);

  // A link to a part of a page needs an element with that id there.
  const missing: string[] = [];
  const checked = new Set<string>();
  for (const { from, path, id } of anchors) {
    const key = `${path}#${id}`;
    if (checked.has(key)) continue;
    checked.add(key);
    await page.goto(path);
    if ((await page.locator(`[id="${id}"]`).count()) === 0) missing.push(`${from} -> ${key}`);
  }
  expect(missing).toEqual([]);
});

test("every page can be reached from the home page", async ({ page }) => {
  test.slow();
  const seen = new Set<string>(["/"]);
  const queue = ["/"];
  while (queue.length > 0) {
    await page.goto(queue.shift()!);
    const links = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>("a[href]")]
        .filter((link) => link.origin === location.origin)
        .map((link) => link.pathname),
    );
    for (const link of links) {
      if (!seen.has(link) && pages.includes(link)) {
        seen.add(link);
        queue.push(link);
      }
    }
  }
  // The 404 page is reached by a wrong address, not by a link.
  const orphans = pages.filter((path) => !seen.has(path) && path !== "/404.html");
  expect(orphans).toEqual([]);
});

test("only the 404 page and tag pages with one post stay out of search results, and out of the sitemap", async ({ request }) => {
  const hidden: string[] = [];
  for (const path of pages) {
    const html = await (await request.get(path)).text();
    const noindex = /<meta name="robots" content="[^"]*noindex/.test(html);
    if (noindex) hidden.push(path);
    // A tag page that lists one post repeats one row of the blog index.
    const thinTag = path.startsWith("/blog/tag/") && html.split('class="entry-list__item"').length === 2;
    expect(noindex, `${path} ${thinTag ? "must" : "must not"} be hidden`).toBe(path === "/404.html" || thinTag);
  }

  const index = await (await request.get("/sitemap-index.xml")).text();
  const files = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]!).pathname);
  const listed = new Map<string, string | undefined>();
  for (const file of files) {
    const xml = await (await request.get(file)).text();
    for (const [, loc, rest] of xml.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)) {
      listed.set(new URL(loc!).pathname, /<lastmod>([^<]+)<\/lastmod>/.exec(rest!)?.[1]);
    }
  }
  expect([...listed.keys()].toSorted()).toEqual(pages.filter((path) => !hidden.includes(path)).toSorted());

  // A post says when it last changed; the other pages make no claim.
  for (const [path, lastmod] of listed) {
    const isPost = /^\/blog\/(?!page\/|category\/|tag\/)[^/]+\/$/.test(path);
    if (isPost) expect(lastmod, `${path} has a date`).toMatch(/^\d{4}-\d{2}-\d{2}/);
    else expect(lastmod, `${path} has no date`).toBeUndefined();
  }
});

test("every link to another site hides where the reader came from", async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    // Every link, as the browser resolves it: "//other.example" counts too.
    const bare = await page.locator("a[href]").evaluateAll((links: HTMLAnchorElement[]) =>
      links
        .filter((link) => link.protocol.startsWith("http") && link.origin !== location.origin)
        .filter((link) => !["noopener", "noreferrer"].every((word) => link.relList.contains(word)))
        .map((link) => link.getAttribute("href")),
    );
    expect(bare, `${path}: links without rel="noopener noreferrer"`).toEqual([]);
  }
});
