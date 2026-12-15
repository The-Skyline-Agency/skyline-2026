import { expect, test, type Page } from "@playwright/test";

const NUMBERED = /\/film\/\w+\/\d{3}\.webp/;
const stage = (page: Page) => page.getByTestId("stage");
const goTo = (page: Page, viewports: number) => page.evaluate((v) => window.scrollTo({ top: v * innerHeight, behavior: "instant" }), viewports);

test("the headline is readable over the still before any frame has arrived", async ({ page }) => {
  await page.route(NUMBERED, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await route.continue().catch(() => {});
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByTestId("preloader")).toBeHidden({ timeout: 2500 });
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  const poster = stage(page).getByTestId("poster");
  await expect(poster).toBeVisible();
  expect(await poster.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("missing frames fall back to the closest one that loaded", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(NUMBERED, (route) => (/(079|095|209)\.webp/.test(route.request().url()) ? route.continue() : route.abort()));
  await page.goto("/");
  await goTo(page, 0.2);
  await expect(stage(page)).toHaveAttribute("data-frame", "95");
  expect(errors).toEqual([]);
});

test("the still steps aside once frames play, so it cannot show through the hole", async ({ page }) => {
  await page.goto("/");
  await goTo(page, 0.7);
  await expect(stage(page)).toHaveAttribute("data-frame", /^1[89]\d$/);
  await expect(page.getByTestId("poster")).toBeHidden();
});

test("the film follows the scroll to its last frame and back", async ({ page }) => {
  await page.goto("/");
  await goTo(page, 1);
  await expect(stage(page)).toHaveAttribute("data-frame", "209");
  await goTo(page, 0);
  await expect(stage(page)).toHaveAttribute("data-frame", "79");
});

test("crossing 1000px swaps the frame set and never stretches the picture", async ({ page, isMobile }) => {
  test.skip(!!isMobile);
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto("/");
  await goTo(page, 0.3);
  await expect(stage(page)).toHaveAttribute("data-set", "desktop");
  await page.setViewportSize({ width: 800, height: 900 });
  await expect(stage(page)).toHaveAttribute("data-set", "phone");
  const gap = () =>
    stage(page)
      .locator("canvas")
      .evaluate((canvas: HTMLCanvasElement) => {
        const ratio = Math.min(devicePixelRatio, 2);
        return Math.max(Math.abs(canvas.width - canvas.clientWidth * ratio), Math.abs(canvas.height - canvas.clientHeight * ratio));
      });
  await expect.poll(gap).toBeLessThanOrEqual(1);
});

test("the capability rows open one at a time, from the keyboard too", async ({ page }) => {
  await page.goto("/#capabilities");
  const list = page.getByTestId("capabilities-list");
  await expect(list).toBeInViewport();
  const rows = list.getByRole("heading", { level: 3 }).getByRole("button");
  await expect(rows).toHaveCount(5);
  for (const row of await rows.all()) await expect(row).toHaveAttribute("aria-expanded", "false");
  await rows.nth(0).click();
  await expect(rows.nth(0)).toHaveAttribute("aria-expanded", "true");
  await rows.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(rows.nth(1)).toHaveAttribute("aria-expanded", "true");
  await expect(rows.nth(0)).toHaveAttribute("aria-expanded", "false");
  await expect(list.getByText("Name, positioning, visual identity")).toBeVisible();
  await expect(list.getByText("We dig into your audience")).toBeHidden();
});

test("both worlds keep their still when video is blocked", async ({ page }) => {
  await page.route(/\.mp4/, (route) => route.abort());
  await page.goto("/");
  for (const at of [1, 1.8]) {
    await goTo(page, at);
    const stills = stage(page).locator("img[src*='/media/world-']");
    await expect(stills).toHaveCount(2);
    for (const still of await stills.all()) await expect.poll(() => still.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the film becomes four plain blocks, one after the other", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("canvas")).toHaveCount(0);
    const tops = await page.locator("[data-beat]").evaluateAll((blocks) => blocks.map((b) => Math.round(b.getBoundingClientRect().top)));
    expect(tops).toHaveLength(4);
    for (let i = 1; i < 4; i++) expect(tops[i]).toBeGreaterThan(tops[i - 1] + 300);
    for (const beat of await page.locator("[data-beat]").all()) await expect(beat).toHaveCSS("opacity", "1");
  });
});
