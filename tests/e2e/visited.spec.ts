import { chromium, expect, test, type BrowserContext, type Locator } from "@playwright/test";
import sharp from "sharp";

// A browser never tells a script whether a link was visited: computed styles
// always describe the unvisited link. So these tests look at the pixels.
// They also need a browser that keeps a history, which the headless shell of
// the other tests does not: each test starts the full Chromium with its own
// empty profile.

const PLUM = { light: [0x87, 0x52, 0x98], dark: [0xa8, 0x6b, 0xc7] } as const;

const near = (value: number | undefined, target: number | undefined) => Math.abs((value ?? 0) - (target ?? 0)) < 24;

/** How many pixels of the element are close to the colour. */
async function pixelsOf(locator: Locator, [red, green, blue]: readonly number[]): Promise<number> {
  const { data } = await sharp(await locator.screenshot()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let count = 0;
  for (let at = 0; at < data.length; at += 3) {
    if (near(data[at], red) && near(data[at + 1], green) && near(data[at + 2], blue)) count += 1;
  }
  return count;
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`visited links, ${colorScheme}`, () => {
    let context: BrowserContext;

    test.beforeEach(async ({ baseURL, viewport }, testInfo) => {
      context = await chromium.launchPersistentContext(testInfo.outputPath("profile"), {
        channel: "chromium",
        baseURL,
        viewport,
        colorScheme,
        reducedMotion: "reduce",
      });
    });
    test.afterEach(async () => {
      await context.close();
    });

    test("a followed link turns plum, and a link in the menu does not", async () => {
      const page = context.pages()[0] ?? (await context.newPage());
      const plum = PLUM[colorScheme];
      await page.goto("/");

      // The first row of the first list on the page, and the first menu link.
      const row = page.locator(".entry-list__item").first();
      const link = row.locator(".entry-list__link");
      const href = await link.getAttribute("href");
      const menu = page.getByRole("navigation", { name: "Main" }).getByRole("link");
      const menuHref = await menu.first().getAttribute("href");

      // The pointer is moved away, so that no hover colour is in the picture.
      await page.mouse.move(0, 0);
      // Before the visit the row shows no plum at all: the eyes beside the
      // number are there, but in the colour of the paper.
      expect(await pixelsOf(row, plum), "the row before the visit").toBe(0);

      await link.click();
      await expect(page).toHaveURL(new RegExp(`${href}$`));
      await page.goto(menuHref ?? "/");
      await page.goto("/");
      await page.mouse.move(0, 0);

      const seenRow = page.locator(".entry-list__item", { has: page.locator(`a[href="${href}"]`) }).first();
      const title = await pixelsOf(seenRow.locator(".entry-list__link"), plum);
      expect(title, "the title after the visit").toBeGreaterThan(20);
      // The row holds more plum than its title: the eyes.
      expect(await pixelsOf(seenRow, plum), "the eyes after the visit").toBeGreaterThan(title);
      expect(await pixelsOf(menu.first(), plum), "the menu link, also visited").toBe(0);
    });
  });
}
