import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { sitePages } from "../../scripts/site-pages.mjs";

// Every page of the built site, from the list the Lighthouse scan also uses.
// `npm run test:e2e` builds the site before Playwright reads this list.
const pages: string[] = sitePages();

// The Content Security Policy, without the hashes Astro adds for its own
// scripts and styles. Any change to the policy must also change this list,
// so the policy cannot get looser unnoticed.
const POLICY = [
  "default-src 'self'",
  "object-src 'none'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'none'",
  "script-src 'self'",
  "style-src 'self'",
];

test("the built site has pages to test", () => {
  expect(pages).toContain("/");
});

for (const path of pages) {
  test.describe(`page ${path}`, () => {
    test("has the parts every page needs", async ({ page, baseURL }) => {
      const problems: string[] = [];
      // A blocked script or style shows up as a console error.
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      page.on("pageerror", (error) => problems.push(error.message));
      // Every file a page loads comes from the site itself.
      const outside: string[] = [];
      page.on("request", (request) => {
        const url = new URL(request.url());
        if (url.protocol.startsWith("http") && url.origin !== new URL(baseURL!).origin) outside.push(request.url());
      });

      await page.goto(path);

      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page).toHaveTitle(/\S/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /\S/);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https:\/\//);
      await expect(page.locator("html")).toHaveAttribute("lang", /\S/);
      await expect(page.getByRole("main")).toHaveCount(1);

      // Checked first: without the tag, reading its content would wait for
      // the whole test timeout and report a timeout, not a missing policy.
      const policyTag = page.locator('meta[http-equiv="content-security-policy"]');
      await expect(policyTag, "the page carries a Content Security Policy").toHaveCount(1);
      const policy = await policyTag.getAttribute("content");
      const directives = (policy ?? "")
        .replaceAll(/\s*'sha(?:256|384|512)-[^']+'/g, "")
        .split(";")
        .map((directive) => directive.trim())
        .filter(Boolean);
      expect(directives.toSorted()).toEqual(POLICY.toSorted());

      expect(outside, "requests to another site").toEqual([]);
      expect(problems).toEqual([]);
    });

    for (const colorScheme of ["light", "dark"] as const) {
      test(`has no axe violations in ${colorScheme} mode`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        const results = await new AxeBuilder({ page })
          // The four WCAG 2.1 A and AA rule sets, plus axe's own good
          // practice rules (landmarks, heading order), which the project
          // treats as defects too.
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"])
          .analyze();
        expect(results.violations).toEqual([]);
      });
    }
  });
}

test.describe("skip link", () => {
  test("is the first stop and moves focus to the main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to content" });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
  });
});
