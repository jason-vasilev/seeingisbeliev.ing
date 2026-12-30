import { expect, test, type Page } from "@playwright/test";

// The eyes are the mark of the site. They follow the pointer, and they must
// stay still for a visitor who asked for less motion.

/** Where each open eye looks, as [x, y] from -1 to 1. */
const looks = (page: Page) =>
  page.locator("[data-eye]").evaluateAll((eyes) =>
    eyes.map((eye) => {
      const style = getComputedStyle(eye);
      return [Number(style.getPropertyValue("--look-x")), Number(style.getPropertyValue("--look-y"))];
    }),
  );

test("the eyes turn toward the pointer", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-eye]").first()).toBeAttached();

  await page.mouse.move(2, 2);
  await expect(page.locator("html")).toHaveAttribute("data-eyes", "tracking");
  // The pointer is above and left of every eye.
  await expect.poll(async () => (await looks(page)).every(([x, y]) => x < 0 && y < 0)).toBe(true);

  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width - 2, height - 2);
  // The header eyes are now above and left of the pointer.
  await expect.poll(async () => (await looks(page)).slice(0, 2).every(([x, y]) => x > 0 && y > 0)).toBe(true);
});

test("the pupils never leave the eye", async ({ page }) => {
  await page.goto("/");
  await page.mouse.move(0, 0);
  await expect(page.locator("html")).toHaveAttribute("data-eyes", "tracking");
  await expect
    .poll(async () => (await looks(page)).every(([x, y]) => Math.hypot(x, y) <= 1.001))
    .toBe(true);
});

test.describe("with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the eyes stay still", async ({ page }) => {
    await page.goto("/");
    const before = await looks(page);

    await page.mouse.move(2, 2);
    await page.mouse.move(200, 300);

    await expect(page.locator("html")).not.toHaveAttribute("data-eyes", "tracking");
    expect(await looks(page)).toEqual(before);

    const animations = await page
      .locator(".eyes__eye")
      .evaluateAll((eyes) => eyes.map((eye) => getComputedStyle(eye).animationName));
    expect(animations.every((name) => name === "none")).toBe(true);
  });

  test("no element animates on its own", async ({ page }) => {
    await page.goto("/");
    const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
    expect(running).toBe(0);
  });
});

test("the eyes are decoration and the logo link has a name", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("svg.eyes").first()).toHaveAttribute("aria-hidden", "true");
  await expect(page.getByRole("link", { name: /home/i }).first()).toBeVisible();
});
