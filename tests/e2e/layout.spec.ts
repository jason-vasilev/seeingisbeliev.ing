import { expect, test } from "@playwright/test";
import { sitePages } from "../../scripts/site-pages.mjs";

const pages: string[] = sitePages();

test.describe("on the narrowest screen", () => {
  // 320 CSS pixels: the width WCAG 1.4.10 (Reflow) asks for.
  test.use({ viewport: { width: 320, height: 640 } });

  test("no page scrolls sideways", async ({ page }) => {
    for (const path of pages) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} is wider than the screen`).toBeLessThanOrEqual(0);
    }
  });
});

// Room made for a scrollbar on a phone-sized screen moved the text after the
// first paint in the Lighthouse scan, and cost pages up to 11 points.
for (const { width, gutter } of [
  { width: 412, gutter: "auto" },
  { width: 1280, gutter: "stable" },
]) {
  test(`room for a scrollbar at ${width}px: ${gutter}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 823 });
    await page.goto("/blog/");
    await expect(page.locator("html")).toHaveCSS("scrollbar-gutter", gutter);
  });
}

test.describe("with a keyboard", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("the header never covers the link that has focus", async ({ page }) => {
    // Going backwards is the hard case: the browser scrolls each link to
    // the top edge, which is where the header sits.
    for (const path of ["/blog/", "/about/", "/blog/category/case-studies/"]) {
      await page.goto(path);
      // Start on the last link of the page content and walk to its first.
      await page.locator("main a").last().focus();
      const headerBottom = (await page.locator(".site-header").boundingBox())!.height;
      const stops = await page.locator("main a").count();
      let checked = 0;
      for (let stop = 0; stop < stops; stop += 1) {
        const top = await page.evaluate(() => {
          const element = document.activeElement;
          return element?.closest("main") ? element.getBoundingClientRect().top : null;
        });
        if (top === null) break;
        expect(top, `${path}: stop ${stop} from the end`).toBeGreaterThanOrEqual(headerBottom);
        checked += 1;
        await page.keyboard.press("Shift+Tab");
      }
      expect(checked, `${path}: every link of the content was a stop`).toBe(stops);
    }
  });
});

test.describe("a row in a list", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("shows its arrow only when it is pointed at or has focus", async ({ page }) => {
    await page.goto("/blog/");
    const row = page.locator(".entry-list__item").first();
    const arrow = row.locator(".entry-list__arrow");
    await page.mouse.move(0, 0);
    await expect(arrow).toHaveCSS("opacity", "0");
    await row.hover();
    await expect(arrow).toHaveCSS("opacity", "1");
    await page.mouse.move(0, 0);
    await expect(arrow).toHaveCSS("opacity", "0");
    await row.locator("a").focus();
    await expect(arrow).toHaveCSS("opacity", "1");
  });
});

test("the eyes come to rest: nothing on a page moves for ever", async ({ page }) => {
  await page.goto("/");
  const endless = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations === Infinity)
      .map((animation) => (animation as CSSAnimation).animationName),
  );
  expect(endless).toEqual([]);
  const longest = await page.evaluate(() =>
    Math.max(0, ...document.getAnimations().map((animation) => Number(animation.effect?.getComputedTiming().endTime))),
  );
  expect(longest, "motion that starts by itself ends within five seconds").toBeLessThanOrEqual(5000);
});
