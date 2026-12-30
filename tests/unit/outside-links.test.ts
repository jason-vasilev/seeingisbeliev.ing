import { createSatteriMarkdownProcessor } from "@astrojs/markdown-satteri";
import { describe, expect, it } from "vitest";
import { isOutside, outsideLinks } from "../../src/lib/outside-links";

const SITE = "https://www.example.com";

describe("isOutside", () => {
  it.each([
    ["https://other.example.org/page", true],
    ["http://other.example.org", true],
    ["https://example.com/", true],
    ["//other.example.org/page", true],
    ["HTTPS://OTHER.EXAMPLE.ORG/", true],
    ["//www.example.com/blog/", false],
    ["blog/", false],
    ["https://www.example.com/blog/", false],
    ["/blog/", false],
    ["#top", false],
    ["mailto:someone@example.com", false],
    ["https://", false],
  ])("%s: %s", (href, outside) => {
    expect(isOutside(href, SITE)).toBe(outside);
  });
});

// The plugin runs inside the Markdown processor that builds the posts, as
// in astro.config.mjs.
async function render(markdown: string): Promise<string> {
  const processor = await createSatteriMarkdownProcessor({ hastPlugins: [outsideLinks(SITE)] });
  return (await processor.render(markdown)).code;
}

describe("outsideLinks", () => {
  it("adds rel to every kind of Markdown link that leaves the site", async () => {
    const html = await render(
      "[out](https://other.example.org/) [short](//other.example.org/) <https://other.example.org/auto> [ref][1]\n\n[1]: https://other.example.org/ref",
    );
    expect(html.match(/<a /g)).toHaveLength(4);
    expect(html.match(/rel="noopener noreferrer"/g)).toHaveLength(4);
  });

  it("leaves a link inside the site alone", async () => {
    const html = await render("[in](/blog/) [same](https://www.example.com/about/) [here](#top)");
    expect(html.match(/<a /g)).toHaveLength(3);
    expect(html).not.toContain("rel=");
  });
});
