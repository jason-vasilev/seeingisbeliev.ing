import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { pagePath, samplePages, sitePages, templateOf } from "../../scripts/site-pages.mjs";

describe("pagePath", () => {
  it.each([
    ["index.html", "/"],
    ["blog/index.html", "/blog/"],
    ["blog/a-post/index.html", "/blog/a-post/"],
    ["404.html", "/404.html"],
    // Only a file named exactly index.html is a folder's page.
    ["blog/myindex.html", "/blog/myindex.html"],
    // A browser reports the path percent-encoded, and so does Lighthouse.
    ["blog/café/index.html", "/blog/caf%C3%A9/"],
    // These would end the path, or split the list of pages given to the scan.
    ["blog/tag/c#/index.html", "/blog/tag/c%23/"],
    ["blog/why?/index.html", "/blog/why%3F/"],
    ["blog/a,b/index.html", "/blog/a%2Cb/"],
  ])("turns %s into %s", (file, path) => {
    expect(pagePath(file)).toBe(path);
  });
});

describe("sitePages", () => {
  const dist = mkdtempSync(join(tmpdir(), "site-pages-"));
  afterAll(() => rmSync(dist, { recursive: true, force: true }));

  it("lists every HTML file and nothing else, sorted", () => {
    mkdirSync(join(dist, "blog", "a-post"), { recursive: true });
    for (const file of ["index.html", "404.html", "robots.txt", "blog/index.html", "blog/a-post/index.html"]) {
      writeFileSync(join(dist, file), "");
    }
    expect(sitePages(dist)).toEqual(["/", "/404.html", "/blog/", "/blog/a-post/"]);
  });

  it("says what to do when the site is not built", () => {
    expect(() => sitePages(join(dist, "missing"))).toThrow(/npm run build/);
  });
});

describe("samplePages", () => {
  it("groups pages by the folder they are in", () => {
    expect(templateOf("/")).toBe("/");
    expect(templateOf("/about/")).toBe("/about/");
    expect(templateOf("/blog/a-post/")).toBe("/blog/*");
    expect(templateOf("/blog/tag/astro/")).toBe("/blog/tag/*");
  });

  it("keeps at most two pages of each template", () => {
    const pages = ["/", "/about/", "/blog/", "/blog/a/", "/blog/b/", "/blog/c/", "/blog/tag/x/"];
    expect(samplePages(pages)).toEqual(["/", "/about/", "/blog/", "/blog/a/", "/blog/b/", "/blog/tag/x/"]);
  });
});
