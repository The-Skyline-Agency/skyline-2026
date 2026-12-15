import { expect, test } from "@playwright/test";

test("is a preview and has one h1", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Where Strategy and Design Grow Together");
});

test("never scrolls sideways", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("the headline is readable without JavaScript", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("http://localhost:3100/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("opacity", "1");
});

test("blocks below the fold wait, then come in", async ({ page }) => {
  await page.goto("/");
  const block = page.locator('[data-reveal][data-shown="false"]').last();
  await expect(block).toHaveCSS("opacity", "0");
  const handle = await block.elementHandle();
  await handle!.scrollIntoViewIfNeeded();
  await expect.poll(() => handle!.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
});

test("reduced motion shows everything at rest", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("html.lenis")).toHaveCount(0);
  for (const y of [0, 1500]) {
    await page.evaluate((top) => scrollTo(0, top), y);
    const moved = await page
      .locator("[data-reveal]")
      .evaluateAll((all) => all.filter((el) => getComputedStyle(el).opacity !== "1" || getComputedStyle(el).translate !== "none").length);
    expect(moved).toBe(0);
  }
  expect(await page.locator("[data-reveal]").count()).toBeGreaterThan(0);
  expect(await page.locator("video").evaluateAll((all) => all.filter((v) => !(v as HTMLVideoElement).paused).length)).toBe(0);
});
