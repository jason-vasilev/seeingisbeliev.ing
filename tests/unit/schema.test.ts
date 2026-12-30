import { describe, expect, it } from "vitest";
import {
  absoluteUrl,
  blogPostingNode,
  breadcrumbNode,
  graph,
  PERSON_ID,
  personNode,
  WEBSITE_ID,
  webPageNode,
} from "../../src/lib/schema";

const posting = {
  path: "/blog/hello/",
  title: "Hello",
  description: "A post.",
  summary: "It says hello.",
  date: new Date("2026-01-02"),
  category: "Performance",
  tags: ["css", "astro"],
  wordCount: 120,
};

describe("absoluteUrl", () => {
  it("puts the live host before a path", () => {
    expect(absoluteUrl("/blog/")).toMatch(/^https:\/\/[^/]+\/blog\/$/);
  });
});

describe("graph", () => {
  it("adds the same WebSite and Person to every page", () => {
    const { "@context": context, "@graph": nodes } = graph(
      webPageNode({ path: "/x/", name: "X", description: "Y" }),
    );
    expect(context).toBe("https://schema.org");
    expect(nodes.map((node) => node["@id"])).toEqual([WEBSITE_ID, PERSON_ID, absoluteUrl("/x/#webpage")]);
  });

  it("does not add a second Person when the page brings its own", () => {
    const { "@graph": nodes } = graph(personNode({ alumniOf: ["A school"] }));
    expect(nodes.filter((node) => node["@id"] === PERSON_ID)).toHaveLength(1);
    expect(nodes.find((node) => node["@id"] === PERSON_ID)).toHaveProperty("alumniOf");
  });
});

describe("blogPostingNode", () => {
  it("builds absolute ids and links the post to its page, blog and author", () => {
    const node = blogPostingNode(posting);
    expect(node["@id"]).toBe(absoluteUrl("/blog/hello/#article"));
    expect(node.mainEntityOfPage).toEqual({ "@id": absoluteUrl("/blog/hello/#webpage") });
    expect(node.author).toEqual({ "@id": PERSON_ID });
    expect(node.headline).toBe("Hello");
    expect(node.abstract).toBe("It says hello.");
    expect(String(node.datePublished)).toMatch(/^2026-01-02/);
  });

  it("gives the date of the last change, or of publication when there is none", () => {
    expect(String(blogPostingNode(posting).dateModified)).toMatch(/^2026-01-02/);
    const updated = blogPostingNode({ ...posting, updated: new Date("2026-03-04") });
    expect(String(updated.dateModified)).toMatch(/^2026-03-04/);
  });

  it("leaves out the image and the project when the post has none", () => {
    const node = blogPostingNode(posting);
    expect(node).not.toHaveProperty("image");
    expect(node).not.toHaveProperty("about");
  });

  it("describes the cover with its size", () => {
    const node = blogPostingNode({ ...posting, image: { url: "/_astro/cover.png", width: 1200, height: 675 } });
    expect(node.image).toEqual({
      "@type": "ImageObject",
      url: absoluteUrl("/_astro/cover.png"),
      width: 1200,
      height: 675,
    });
  });
});

describe("breadcrumbNode", () => {
  it("starts at the home page and numbers the steps from 1", () => {
    const node = breadcrumbNode("/blog/hello/", [
      { name: "Blog", path: "/blog/" },
      { name: "Hello", path: "/blog/hello/" },
    ]);
    const items = node.itemListElement as { position: number; name: string }[];
    expect(items.map(({ position }) => position)).toEqual([1, 2, 3]);
    expect(items[0]?.name).toBe("Home");
    expect(items.at(-1)?.name).toBe("Hello");
  });
});
