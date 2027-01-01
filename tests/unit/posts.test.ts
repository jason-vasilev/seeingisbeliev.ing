import { describe, expect, it } from "vitest";
import {
  countTags,
  formatDate,
  formatMonth,
  pageCount,
  readingTime,
  relatedPosts,
  clip,
  tagLabel,
  wordCount,
  type PostLike,
} from "../../src/lib/posts";

const post = (id: string, category: string, tags: string[], date = "2026-01-01"): PostLike => ({
  id,
  data: { category, tags, date: new Date(date) },
});

describe("relatedPosts", () => {
  const current = post("current", "performance", ["css", "javascript"]);

  it("never lists the post itself or a post with nothing in common", () => {
    const all = [current, post("other", "career", ["mentoring"])];
    expect(relatedPosts(current, all)).toEqual([]);
  });

  it("ranks a shared tag above a shared category", () => {
    const sameCategory = post("same-category", "performance", []);
    const sameTag = post("same-tag", "career", ["css"]);
    const both = post("both", "performance", ["css", "javascript"]);
    const ids = relatedPosts(current, [sameCategory, current, sameTag, both]).map(({ id }) => id);
    expect(ids).toEqual(["both", "same-tag", "same-category"]);
  });

  it("puts the newer post first when two are equally alike", () => {
    const older = post("older", "performance", [], "2025-01-01");
    const newer = post("newer", "performance", [], "2026-06-01");
    expect(relatedPosts(current, [older, newer]).map(({ id }) => id)).toEqual(["newer", "older"]);
  });

  it("keeps to the limit", () => {
    const many = Array.from({ length: 6 }, (_, index) => post(`p${index}`, "performance", []));
    expect(relatedPosts(current, many)).toHaveLength(3);
    expect(relatedPosts(current, many, 2)).toHaveLength(2);
  });

  it("copes with a blog that has one post", () => {
    expect(relatedPosts(current, [current])).toEqual([]);
  });
});

describe("countTags", () => {
  it("counts each tag and sorts by use, then by name", () => {
    const posts = [post("a", "x", ["css", "astro"]), post("b", "x", ["css"]), post("c", "x", ["aeo"])];
    expect(countTags(posts)).toEqual([
      { tag: "css", count: 2 },
      { tag: "aeo", count: 1 },
      { tag: "astro", count: 1 },
    ]);
  });

  it("returns nothing for no posts", () => {
    expect(countTags([])).toEqual([]);
  });
});

describe("tagLabel", () => {
  it.each([
    ["web-performance", "Web performance"],
    ["css", "CSS"],
    ["aeo", "AEO"],
    ["astro", "Astro"],
    ["vue", "Vue"],
    ["javascript", "JavaScript"],
    ["typescript", "TypeScript"],
    ["ai-agents", "AI agents"],
    ["llm-citations", "LLM citations"],
    ["technical-seo", "Technical SEO"],
    // Words that are also properties of every object.
    ["constructor", "Constructor"],
    ["js-constructor", "Js constructor"],
  ])("turns %s into %s", (tag, label) => {
    expect(tagLabel(tag)).toBe(label);
  });
});

describe("clip", () => {
  it("leaves a text that fits as it is", () => {
    expect(clip("Short enough.", 20)).toBe("Short enough.");
  });

  it("cuts a long text at a word and never passes the limit", () => {
    const clipped = clip("One two three; four five six seven", 20);
    expect(clipped).toBe("One two three; four…");
    expect(clipped.length).toBeLessThanOrEqual(20);
    expect(clip("One two three; four five", 15)).toBe("One two three…");
    expect(clip("One two three; four five", 17)).toBe("One two three…");
  });

  it("cuts inside the first word when that word alone is too long", () => {
    expect(clip("Supercalifragilistic word", 10)).toBe("Supercali…");
  });
});

describe("wordCount", () => {
  it("counts words, whatever the space between them", () => {
    expect(wordCount("  one two\n\nthree  ")).toBe(3);
    expect(wordCount("")).toBe(0);
  });
});

describe("readingTime", () => {
  it("is never less than one minute", () => {
    expect(readingTime("")).toBe(1);
    expect(readingTime("three short words")).toBe(1);
  });

  it("counts 220 words a minute", () => {
    expect(readingTime("word ".repeat(660))).toBe(3);
  });
});

describe("dates", () => {
  it("writes a day in full, whatever the time zone of the machine", () => {
    expect(formatDate(new Date("2026-12-22"))).toBe("22 December 2026");
    // The last day of a year must not slip into the next one.
    expect(formatDate(new Date("2026-12-31"))).toBe("31 December 2026");
  });

  it("writes a month in short", () => {
    expect(formatMonth("2024-04")).toBe("Apr 2024");
  });
});

describe("pageCount", () => {
  it.each([
    [0, 1],
    [1, 1],
    [12, 1],
    [13, 2],
    [25, 3],
  ])("needs for %i posts %i page(s)", (posts, pages) => {
    expect(pageCount(posts)).toBe(pages);
  });
});
