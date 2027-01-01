import { describe, expect, it } from "vitest";
import { isNoindex, lastModified } from "../../src/lib/sitemap";

describe("isNoindex", () => {
  it("finds the tag that keeps a page out of search results", () => {
    expect(isNoindex('<head><meta name="robots" content="noindex"></head>')).toBe(true);
    expect(isNoindex('<head><meta name="robots" content="noindex, follow"></head>')).toBe(true);
  });

  it("lets every other page through", () => {
    expect(isNoindex('<head><meta name="description" content="How noindex works."></head>')).toBe(false);
    expect(isNoindex('<head><meta name="robots" content="index"></head>')).toBe(false);
  });
});

describe("lastModified", () => {
  const published = '<meta property="article:published_time" content="2026-01-02T00:00:00.000Z">';
  const modified = '<meta property="article:modified_time" content="2026-03-04T00:00:00.000Z">';

  it("is the day of the last change when the post has one", () => {
    expect(lastModified(published + modified)).toBe("2026-03-04T00:00:00.000Z");
  });

  it("is the day of publication otherwise", () => {
    expect(lastModified(published)).toBe("2026-01-02T00:00:00.000Z");
  });

  it("is nothing for a page that is no post", () => {
    expect(lastModified("<title>About</title>")).toBeUndefined();
  });
});
