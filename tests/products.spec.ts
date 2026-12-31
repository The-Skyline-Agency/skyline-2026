import { expect, test } from "@playwright/test";
import { open } from "./open";

test("the page scrolls, shows both products, and links out in a new tab", async ({ page }) => {
  await page.goto("/products");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  expect(await page.evaluate(() => "loading" in document.documentElement.dataset)).toBe(false); // no preloader here to lift the hold
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  for (const [id, href] of [["reviewproof", "https://www.reviewproof.io"], ["repoply", "https://repoply.com"]]) {
    const product = page.locator(`#${id}`);
    await product.scrollIntoViewIfNeeded();
    const link = product.getByRole("link");
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("target", "_blank");
    await product.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => product.locator("img").evaluateAll((all) => all.every((img) => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
  }
});

test("its menu leads back to the homepage's sections", async ({ page, isMobile }) => {
  await page.goto("/products");
  const hrefs = await page.locator("nav a, header > a").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
  expect(hrefs.filter((href) => href.startsWith("#"))).toEqual([]);
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  else await page.getByRole("button", { name: "Work" }).hover();
  await page.getByRole("link", { name: "Case studies" }).first().click();
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.locator("#work")).toBeAttached();
});

test("the homepage menu leads to it", async ({ page, isMobile }) => {
  await open(page);
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  else await page.getByRole("button", { name: "About" }).hover();
  await page.getByRole("link", { name: "Our products" }).first().click();
  await expect(page).toHaveURL(/\/products$/);
});

test("the review demo lands new reviews on screen, and stays still with reduced motion", async ({ page }) => {
  const demo = page.getByRole("img", { name: /Animated demo/ });
  await page.goto("/products");
  await demo.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(demo.locator("li").first()).toContainText("Maya R.");
  await expect(demo.locator("li").first()).toContainText("Dev P.", { timeout: 6000 });
  await expect(demo).toContainText("1,285 verified reviews");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await demo.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(4000);
  await expect(demo.locator("li").first()).toContainText("Maya R.");
  await expect(demo.locator(".demo-fly")).toHaveCSS("opacity", "0");
  const drawing = page.getByRole("img", { name: /^Illustration/ });
  await drawing.scrollIntoViewIfNeeded();
  await expect.poll(() => drawing.evaluate((el: HTMLImageElement) => el.currentSrc)).toContain("repoply-still.svg");
});

test("the scroll cue flies to the first product", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: "Scroll down to the products" }).click();
  await expect(page.locator("#reviewproof h2")).toBeInViewport({ timeout: 5000 });
});
