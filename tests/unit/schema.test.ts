import { describe, expect, it } from "vitest";
import {
  absoluteUrl,
  blogNode,
  blogPostingNode,
  breadcrumbNode,
  graph,
  itemListNode,
  PERSON_ID,
  personNode,
  projectNode,
  projectSummaryNode,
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
    const { "@graph": nodes } = graph(personNode({ role: true }));
    expect(nodes.filter((node) => node["@id"] === PERSON_ID)).toHaveLength(1);
    expect(nodes.find((node) => node["@id"] === PERSON_ID)).toHaveProperty("jobTitle");
  });
});

describe("personNode", () => {
  it("holds only the name and the profiles unless a page shows more", () => {
    expect(Object.keys(personNode()).toSorted()).toEqual(["@id", "@type", "name", "sameAs", "url"]);
  });

  it("adds the role, the city and the profile one by one", () => {
    expect(personNode({ role: true })).toHaveProperty("worksFor");
    expect(personNode({ role: true })).not.toHaveProperty("address");
    expect(personNode({ city: true })).toHaveProperty("address");
    const profile = personNode({
      profile: {
        image: "/_astro/me.jpg",
        alumniOf: ["A school"],
        credentials: [{ name: "A course", issuer: "A body", issued: "2026-04" }],
      },
    });
    expect(profile.image).toBe(absoluteUrl("/_astro/me.jpg"));
    expect(profile).toHaveProperty("knowsAbout");
    expect(profile.hasCredential).toHaveLength(1);
  });
});

describe("webPageNode", () => {
  it("points at its list and its breadcrumb only when the page has them", () => {
    const plain = webPageNode({ path: "/x/", name: "X", description: "Y" });
    expect(plain).not.toHaveProperty("mainEntity");
    expect(plain).not.toHaveProperty("breadcrumb");
    const full = webPageNode({ path: "/x/", name: "X", description: "Y", mainEntity: "id", breadcrumb: true });
    expect(full.mainEntity).toEqual({ "@id": "id" });
    expect(full.breadcrumb).toEqual({ "@id": breadcrumbNode("/x/", [])["@id"] });
  });
});

describe("blogNode", () => {
  it("is short on a post page and whole on the blog index", () => {
    expect(blogNode()).not.toHaveProperty("description");
    expect(blogNode("About the blog.")).toHaveProperty("mainEntityOfPage");
    expect(blogNode()["@id"]).toBe(blogNode("About the blog.")["@id"]);
  });
});

const project = {
  id: "a-site",
  title: "A site",
  description: "It does a thing.",
  kind: "own" as const,
  year: 2025,
  stack: ["HTML", "CSS"],
};

describe("projectNode", () => {
  it("calls a personal project with a repository source code", () => {
    const node = projectNode({ ...project, repo: "https://example.com/repo" });
    expect(node["@type"]).toBe("SoftwareSourceCode");
    expect(node.codeRepository).toBe("https://example.com/repo");
    expect(node.author).toEqual({ "@id": PERSON_ID });
  });

  it("calls every other project a creative work", () => {
    expect(projectNode(project)["@type"]).toBe("CreativeWork");
    const client = projectNode({ ...project, kind: "client", client: "A client", agency: "An agency", repo: "https://example.com/repo" });
    expect(client["@type"]).toBe("CreativeWork");
    expect(client).not.toHaveProperty("codeRepository");
    expect(client.contributor).toEqual({ "@id": PERSON_ID });
    expect(client.sourceOrganization).toEqual({ "@type": "Organization", name: "A client" });
    expect(client.producer).toEqual({ "@type": "Organization", name: "An agency" });
  });

  it("names the case study only when that post is public", () => {
    expect(projectNode(project)).not.toHaveProperty("subjectOf");
    expect(projectNode({ ...project, postPath: "/blog/a-site/" }).subjectOf).toEqual({
      "@id": absoluteUrl("/blog/a-site/#article"),
    });
  });

  it("has a short form with the same id and type", () => {
    const short = projectSummaryNode(project);
    expect(short["@id"]).toBe(projectNode(project)["@id"]);
    expect(short["@type"]).toBe(projectNode(project)["@type"]);
    expect(short).not.toHaveProperty("keywords");
  });
});

describe("itemListNode", () => {
  it("links a page by its address and a node by its id", () => {
    const node = itemListNode("/x/", [
      { name: "A page", path: "/a/" },
      { name: "A node", id: "https://example.com/#node" },
    ]);
    expect(node.numberOfItems).toBe(2);
    expect(node.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "A page", url: absoluteUrl("/a/") },
      { "@type": "ListItem", position: 2, name: "A node", item: { "@id": "https://example.com/#node" } },
    ]);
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
