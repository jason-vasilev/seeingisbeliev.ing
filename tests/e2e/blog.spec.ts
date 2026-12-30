import { expect, test, type Page } from "@playwright/test";
import { sitePages } from "../../scripts/site-pages.mjs";

const pages: string[] = sitePages();
const posts = pages.filter((path) => /^\/blog\/(?!page\/|category\/|tag\/)[^/]+\/$/.test(path));
const categories = pages.filter((path) => path.startsWith("/blog/category/"));
const tags = pages.filter((path) => path.startsWith("/blog/tag/"));

/** The posts a listing page links to, in its main content. */
async function listedPosts(page: Page): Promise<string[]> {
  const links = await page
    .getByRole("main")
    .getByRole("listitem")
    .getByRole("link")
    .evaluateAll((elements) => elements.map((element) => element.getAttribute("href") ?? ""));
  return [...new Set(links.filter((href) => posts.includes(href)))];
}

test("the build has posts, categories and tags to test", () => {
  expect(posts.length).toBeGreaterThan(0);
  expect(categories.length).toBeGreaterThan(0);
  expect(tags.length).toBeGreaterThan(0);
});

test("every post opens with a summary, before the body", async ({ page }) => {
  for (const path of posts) {
    await page.goto(path);
    const summary = page.getByRole("region", { name: "In short" });
    await expect(summary, `${path} has a summary`).toBeVisible();
    const order = await page.evaluate(() => {
      const summaryElement = document.querySelector('[aria-labelledby="summary-title"]')!;
      const body = document.querySelector(".prose")!;
      return summaryElement.compareDocumentPosition(body) & Node.DOCUMENT_POSITION_FOLLOWING;
    });
    expect(order, `${path}: the summary comes first`).toBeTruthy();
  }
});

test("every post has a picture with a text alternative, a category and tags", async ({ page }) => {
  for (const path of posts) {
    await page.goto(path);
    const cover = page.locator(".post__cover img");
    await expect(cover, `${path} has a cover`).toBeVisible();
    expect((await cover.getAttribute("alt"))?.length, `${path}: the cover has alt text`).toBeGreaterThan(10);
    await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link")).toHaveCount(3);
    expect(await page.locator('a[href^="/blog/tag/"]').count(), `${path} has tags`).toBeGreaterThan(0);
  }
});

test("a category page lists exactly the posts of that category", async ({ page }) => {
  // Collect each post's category from its own page.
  const byCategory = new Map<string, string[]>();
  for (const path of posts) {
    await page.goto(path);
    const category = await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link").last().getAttribute("href");
    byCategory.set(category!, [...(byCategory.get(category!) ?? []), path]);
  }
  expect([...byCategory.keys()].toSorted()).toEqual(categories.toSorted());

  for (const category of categories) {
    await page.goto(category);
    const listed = await listedPosts(page);
    expect(listed.toSorted(), category).toEqual(byCategory.get(category)!.toSorted());
  }
});

test("a tag page lists only posts that carry the tag", async ({ page }) => {
  for (const tag of tags.slice(0, 6)) {
    await page.goto(tag);
    const listed = await listedPosts(page);
    expect(listed.length, `${tag} lists a post`).toBeGreaterThan(0);
    for (const post of listed) {
      await page.goto(post);
      await expect(page.locator(`a[href="${tag}"]`).first(), `${post} carries ${tag}`).toBeAttached();
    }
  }
});

test("the blog index and its further pages list every post once", async ({ page }) => {
  const indexes = ["/blog/", ...pages.filter((path) => path.startsWith("/blog/page/"))];
  const listed: string[] = [];
  for (const index of indexes) {
    await page.goto(index);
    listed.push(...(await listedPosts(page)));
  }
  expect(listed.toSorted()).toEqual(posts.toSorted());
});

test("related posts never include the post itself", async ({ page }) => {
  for (const path of posts) {
    await page.goto(path);
    const related = await page.getByRole("region", { name: "Related posts" }).getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(related, path).not.toContain(path);
    expect(related.length, `${path} has at most three`).toBeLessThanOrEqual(3);
  }
});

test("every project links to a post about it", async ({ page }) => {
  await page.goto("/projects/");
  const studies = await page.getByRole("link", { name: /case study/i }).evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
  expect(studies.length).toBeGreaterThan(0);
  expect(await page.getByRole("heading", { level: 3 }).count()).toBe(studies.length);
  for (const study of studies) expect(posts, study).toContain(study);
});

test("the feed lists every post with an absolute link", async ({ request }) => {
  const xml = await (await request.get("/rss.xml")).text();
  const links = [...xml.matchAll(/<item>.*?<link>([^<]+)<\/link>/gs)].map((match) => match[1]!);
  for (const link of links) expect(link).toMatch(/^https:\/\//);
  expect(links.map((link) => new URL(link).pathname).toSorted()).toEqual(posts.toSorted());
});

/** The first post whose cover is a drawing: only a drawing has a dark file. */
async function postWithDrawnCover(page: Page): Promise<string> {
  for (const path of posts) {
    await page.goto(path);
    if ((await page.locator(".post__cover source[media]").count()) > 0) return path;
  }
  throw new Error("No post shows a drawn cover.");
}

test.describe("in dark mode", () => {
  test.use({ colorScheme: "dark" });

  test("a drawn cover comes on dark paper", async ({ page }) => {
    await postWithDrawnCover(page);
    const cover = page.locator(".post__cover img");
    await expect.poll(() => cover.evaluate((image: HTMLImageElement) => image.currentSrc)).toContain("-dark.");
  });
});

test("in light mode a drawn cover comes on light paper", async ({ page }) => {
  await postWithDrawnCover(page);
  const source = await page.locator(".post__cover img").evaluate((image: HTMLImageElement) => image.currentSrc);
  expect(source).not.toContain("-dark.");
});

test("llms.txt lists every post with an absolute link", async ({ request }) => {
  const text = await (await request.get("/llms.txt")).text();
  expect(text).toMatch(/^# \S/);
  const links = [...text.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((match) => new URL(match[1]!).pathname);
  for (const post of posts) expect(links, post).toContain(post);
  // Nothing in it points at a page that was not built.
  for (const link of links.filter((path) => path.endsWith("/"))) expect(pages, link).toContain(link);
});
