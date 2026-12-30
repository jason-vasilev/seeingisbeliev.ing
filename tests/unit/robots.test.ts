import { describe, expect, it } from "vitest";
import { robotsTxt } from "../../src/lib/robots";

const site = new URL("https://www.example.com");

describe("robotsTxt", () => {
  it("turns every crawler away before launch", () => {
    expect(robotsTxt(false, site)).toBe("User-agent: *\nDisallow: /\n");
  });

  it("opens the site and names the sitemap after launch", () => {
    const text = robotsTxt(true, site);
    expect(text).toContain("Allow: /");
    expect(text).not.toContain("Disallow");
    expect(text).toContain("Sitemap: https://www.example.com/sitemap-index.xml");
  });
});
