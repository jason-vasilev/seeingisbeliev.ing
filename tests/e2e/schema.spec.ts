import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { sitePages } from "../../scripts/site-pages.mjs";

// Every page carries one JSON-LD graph. The 404 page is the exception: it
// is no part of the site's content and must not be indexed.
const pages: string[] = sitePages().filter((path: string) => path !== "/404.html");
const posts = pages.filter((path) => /^\/blog\/(?!page\/|category\/|tag\/)[^/]+\/$/.test(path));

type Node = Record<string, unknown> & { "@type"?: string | string[]; "@id"?: string };

async function readGraph(page: Page): Promise<Node[]> {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(blocks, "one JSON-LD block a page").toHaveLength(1);
  const data = JSON.parse(blocks[0]!) as { "@context"?: string; "@graph"?: Node[] };
  expect(data["@context"]).toBe("https://schema.org");
  expect(Array.isArray(data["@graph"])).toBe(true);
  return data["@graph"]!;
}

const idsOf = (graph: Node[]) => graph.map((node) => node["@id"]).filter((id): id is string => Boolean(id));

// The ids each other page defines, read once for each worker.
const otherPages = new Map<string, Promise<string[]>>();
function idsOnPage(request: APIRequestContext, path: string): Promise<string[]> {
  if (!otherPages.has(path)) {
    otherPages.set(
      path,
      request.get(path).then(async (response) => {
        const html = await response.text();
        const block = /<script type="application\/ld\+json">(.*?)<\/script>/s.exec(html)?.[1];
        return block ? idsOf((JSON.parse(block) as { "@graph": Node[] })["@graph"]) : [];
      }),
    );
  }
  return otherPages.get(path)!;
}

const types = (node: Node) => [node["@type"]].flat();
const find = (graph: Node[], type: string) => graph.find((node) => types(node).includes(type));

for (const path of pages) {
  test(`${path}: the structured data parses and its nodes link up`, async ({ page, request }) => {
    await page.goto(path);
    const graph = await readGraph(page);

    for (const node of graph) expect(node["@type"], "every node has a type").toBeTruthy();

    const ids = idsOf(graph);
    for (const id of ids) expect(id).toMatch(/^https:\/\//);
    expect(new Set(ids).size, "no id is used twice").toBe(ids.length);

    expect(find(graph, "WebSite")).toBeTruthy();
    expect(find(graph, "Person")).toBeTruthy();

    // The page node names this page, by its canonical address.
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(graph.some((node) => node.url === canonical)).toBe(true);

    // A reference must point at a node in this graph, or at a node that
    // the page in its address defines (a post, the project list, the blog).
    const references = JSON.stringify(graph).match(/\{"@id":"[^"]+"\}/g) ?? [];
    for (const reference of references) {
      const id = (JSON.parse(reference) as { "@id": string })["@id"];
      if (ids.includes(id)) continue;
      const home = new URL(id).pathname;
      expect(home, `${id} is not in this graph, so another page must define it`).not.toBe(path);
      expect(pages, `${id} names a built page`).toContain(home);
      expect(await idsOnPage(request, home), `${home} defines ${id}`).toContain(id);
    }

    // A page that shows a list says so, and the list is in the graph.
    const list = find(graph, "ItemList");
    if (list) {
      const collection = find(graph, "CollectionPage");
      expect(collection?.mainEntity, "the page points at its list").toEqual({ "@id": list["@id"] });
    }
  });
}

test("the build has posts to test", () => {
  expect(posts.length).toBeGreaterThan(0);
});

for (const path of posts) {
  test(`${path}: the post is described as the page shows it`, async ({ page }) => {
    await page.goto(path);
    const graph = await readGraph(page);
    const post = find(graph, "BlogPosting");

    expect(post).toBeTruthy();
    for (const key of ["headline", "datePublished", "dateModified", "author", "mainEntityOfPage", "image", "abstract"]) {
      expect(post, `BlogPosting.${key}`).toHaveProperty(key);
    }
    expect(String(post!.datePublished)).toMatch(/^\d{4}-\d{2}-\d{2}/);

    // What the schema says must be what the reader sees.
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(String(post!.headline));
    await expect(page.getByRole("main")).toContainText(String(post!.abstract));
    // The author in the schema is a name the reader can see and follow.
    const person = find(graph, "Person");
    await expect(page.getByRole("main").locator('a[rel="author"]')).toHaveText(String(person!.name));
    await expect(page.getByRole("main")).toContainText(String(person!.jobTitle));
    // The post is part of the blog, and this page says what that is.
    expect(find(graph, "Blog")?.["@id"]).toBe((post!.isPartOf as Node)["@id"]);
    const image = post!.image as { url: string };
    const response = await page.request.get(new URL(image.url).pathname);
    expect(response.status(), "the image in the schema exists").toBe(200);

    expect(find(graph, "BreadcrumbList")).toBeTruthy();
    await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeVisible();
  });
}

test("/about/: the page is a profile of the owner", async ({ page }) => {
  await page.goto("/about/");
  const graph = await readGraph(page);
  const profile = find(graph, "ProfilePage");
  const person = find(graph, "Person");
  expect(profile).toBeTruthy();
  expect(profile!.mainEntity).toEqual({ "@id": person!["@id"] });
  await expect(page.getByRole("heading", { level: 1 })).toContainText(String(person!.name));
});
