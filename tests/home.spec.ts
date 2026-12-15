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

test("sections come in order and every link inside the page has a target", async ({ page }) => {
  await page.goto("/");
  const ids = await page.locator("main > section, footer").evaluateAll((all) => all.map((el) => el.id));
  expect(ids).toEqual(["film", "services", "approach", "solves", "about", "work", "more-work", "contact"]);
  const missing = await page
    .locator("a[href^='#']")
    .evaluateAll((all) => all.map((a) => a.getAttribute("href")!).filter((href) => !document.getElementById(href.slice(1))));
  expect(missing).toEqual([]);
});

test("the footer has the contact details and a way back up", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer.getByRole("link", { name: "accounts@theskylineagency.com" })).toHaveAttribute("href", "mailto:accounts@theskylineagency.com");
  await expect(footer.getByRole("link", { name: "+1 972 861 0416" })).toHaveAttribute("href", "tel:+19728610416");
  await expect(footer.getByText("1529 Dragon St")).toBeVisible();
  await footer.getByRole("link", { name: "Back to top" }).click();
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 8000 }).toBe(0);
  await expect(page.locator("#main")).toBeFocused();
});

test("one button stops every loop and starts it again", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo({ top: innerHeight, behavior: "instant" }));
  const playing = () => page.locator("video").evaluateAll((all) => all.filter((v) => !(v as HTMLVideoElement).paused).length);
  await expect.poll(playing).toBeGreaterThan(0);
  const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getTiming().iterations === Infinity).length);
  const toggle = page.getByRole("button", { name: "Pause motion" });
  await toggle.click();
  await expect.poll(playing).toBe(0);
  expect(await running()).toBe(0);
  await page.getByRole("button", { name: "Play motion" }).click();
  await expect.poll(playing).toBeGreaterThan(0);
});

test("every link and button is at least 24px each way", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Skip to content" }).focus();
  const small = await page.locator("a, button").evaluateAll((all) =>
    all
      .filter((el) => el.checkVisibility() && !el.closest("[data-reveal]"))
      .map((el) => ({ name: el.textContent, width: (el as HTMLElement).offsetWidth, height: (el as HTMLElement).offsetHeight }))
      .filter(({ width, height }) => width < 24 || height < 24),
  );
  expect(small).toEqual([]);
});

test("a short window gets the wide still, so the headline stays off the flowers", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto("/");
  await expect.poll(() => page.getByTestId("poster").evaluate((img: HTMLImageElement) => img.currentSrc)).toContain("/film/desktop/");
});
