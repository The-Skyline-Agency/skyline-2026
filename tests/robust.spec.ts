import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

// Conditions a visitor can meet that the design pages do not show: odd links, short phones, rotation, lost files.

const NUMBERED = /\/film\/\w+\/\d{3}\.webp/;
const SCRIPTS = /\/_next\/static\/.*\.js/;
const poster = (page: Page) => page.getByTestId("poster");
const goTo = (page: Page, viewports: number) => page.evaluate((v) => window.scrollTo({ top: v * innerHeight, behavior: "instant" }), viewports);
const under = (page: Page, selector: string, past = 0) =>
  page.locator(selector).first().evaluate((el, v) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + v, behavior: "instant" }), past);

for (const hash of ["#1", "#a=b", "#_=_", "#work?x=1"]) {
  test(`an address ending in ${hash} still opens the page`, async ({ page }) => {
    await page.goto(`/${hash}`);
    await page.waitForTimeout(800);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator("#contact")).toHaveCount(1);
  });
}

test.describe("phones of every height", () => {
  test.skip(({ isMobile }) => !isMobile);
  for (const [width, height] of [[390, 844], [430, 740], [375, 667], [390, 664], [360, 640], [320, 640]]) {
    test(`all five services fit, and the cards stay off the headline, at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await goTo(page, 2);
      const rows = page.getByTestId("capabilities-list").getByRole("button");
      await rows.first().click();
      await page.waitForTimeout(600);
      const last = (await rows.last().boundingBox())!;
      expect(last.y + last.height).toBeLessThanOrEqual(height);
      await under(page, "#approach-growth");
      const step = page.locator("[data-step]").nth(2);
      await expect(step).toHaveCSS("opacity", "1");
      const cards = (await step.getByTestId("cards").boundingBox())!;
      const title = (await step.getByRole("heading").boundingBox())!;
      expect(cards.y + cards.height).toBeLessThanOrEqual(title.y);
    });
  }
});

test("a menu link to a service card lands on the card", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(500);
  for (const id of ["launch", "grow"]) {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(200);
    await page.locator(`a[href="#${id}"]`).first().evaluate((link: HTMLElement) => link.click());
    const top = () => page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top));
    await expect.poll(top, { timeout: 8000 }).toBeLessThanOrEqual(74);
    await page.waitForTimeout(900);
    expect(await top()).toBeGreaterThanOrEqual(60);
  }
});

test("a service card shows as soon as part of it is on screen", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(500);
  const top = await page.locator("#services [data-reveal=panel]").first().evaluate((el) => {
    let y = 0;
    for (let x: HTMLElement | null = el as HTMLElement; x; x = x.offsetParent as HTMLElement | null) y += x.offsetTop;
    return y;
  });
  await page.evaluate((y) => window.scrollTo({ top: y - innerHeight + 200, behavior: "instant" }), top);
  await expect(page.locator("#services [data-reveal=panel]").first()).toHaveCSS("opacity", "1");
});

test("a link to a step is followed once, not again on reload or rotation", async ({ page }) => {
  for (const hash of ["#approach-design", "#capabilities"]) {
    await page.goto("about:blank");
    await page.goto(`/${hash}`);
    await page.waitForTimeout(800);
    await under(page, "#work");
    await page.waitForTimeout(400);
    const place = () => page.locator("#work").evaluate((el) => Math.abs(el.getBoundingClientRect().top));
    await page.reload();
    await page.waitForTimeout(1200);
    expect(await place()).toBeLessThan(150);
    const { width, height } = page.viewportSize()!;
    await page.setViewportSize({ width, height: 500 });
    await page.waitForTimeout(400);
    await under(page, "#work");
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(800);
    const film = await page.evaluate(() => scrollY / innerHeight);
    expect(film).toBeGreaterThan(4.5);
  }
});

test("the stone is still there after rotation and after motion is switched off", async ({ page }) => {
  await page.goto("/");
  const stage = page.getByTestId("stage");
  await expect(stage).toHaveAttribute("data-ready", "");
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: height, height: Math.min(width, 500) });
  await expect(poster(page)).toBeVisible();
  await page.setViewportSize({ width, height });
  await expect(stage).toHaveAttribute("data-ready", "");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(poster(page)).toBeVisible();
});

test("the landscapes are not covered when the frames that open the stone never arrive", async ({ page }) => {
  await page.route(NUMBERED, (route) => (/(079|095|111|127|143|159)\.webp/.test(route.request().url()) ? route.continue() : route.abort()));
  await page.goto("/");
  await goTo(page, 0.3);
  await expect(page.getByTestId("stage")).toHaveAttribute("data-frame", /\d/);
  await expect(page.locator("canvas")).toHaveCSS("opacity", "1");
  await goTo(page, 1);
  await expect(page.locator("canvas")).toHaveCSS("opacity", "0");
});

test("frames lost to a dropped connection are fetched again", async ({ page }) => {
  let down = true;
  await page.route(NUMBERED, (route) => (down ? route.abort() : route.continue()));
  await page.goto("/");
  await page.waitForTimeout(800);
  down = false;
  await goTo(page, 1);
  await expect(page.getByTestId("stage")).toHaveAttribute("data-frame", "209", { timeout: 8000 });
});

test("a quick resize never leaves the cover or a hidden stone behind", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("preloader")).toBeHidden();
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width, height: 500 });
  await page.waitForTimeout(200);
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(2500);
  await expect(page.getByTestId("preloader")).toBeHidden();
  await expect(page.locator("[data-beat=hero] > div").first()).toHaveCSS("opacity", "1");
});

test("the ripple loop never covers the film after the window widens", async ({ page, isMobile }) => {
  test.skip(isMobile);
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto("/");
  await expect(page.getByTestId("preloader")).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("[data-loop]")).toHaveCount(1);
  await goTo(page, 1);
  await expect(page.locator("[data-loop]")).toHaveCSS("opacity", "0");
});

test("the open menu closes when the window grows past it", async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 1180 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.locator("dialog")).toHaveAttribute("open", "");
  await page.setViewportSize({ width: 1180, height: 820 });
  await expect(page.locator("dialog")).not.toHaveAttribute("open", "");
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
});

test("every approach step can be reached by Tab and is there for screen readers", async ({ page, isMobile }) => {
  test.skip(!!isMobile);
  await page.goto("/");
  for (const name of ["Good Stewards of Your Dollar", "We design identities and websites people remember, then build them to last"]) await expect(page.getByRole("heading", { name })).toHaveCount(1);
  await page.locator("#services a").last().focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "See the work" })).toBeFocused();
  await expect(page.locator("[data-step]").nth(1)).toHaveCSS("opacity", "1");
  await page.keyboard.press("Tab");
  await expect(page.locator("[data-step]").nth(2).getByRole("link")).toBeFocused();
  await expect(page.locator("[data-step]").nth(2)).toHaveCSS("opacity", "1");
});

test("switching on reduced motion stops what is already moving", async ({ page }) => {
  await page.goto("/");
  await goTo(page, 1);
  const playing = () => page.locator("video").evaluateAll((all) => all.filter((v) => !(v as HTMLVideoElement).paused).length);
  await expect.poll(playing).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(playing).toBe(0);
  await expect(page.locator("html.lenis")).toHaveCount(0);
  await under(page, "#contact");
  await page.waitForTimeout(500);
  expect(await playing()).toBe(0);
});

test("if the scripts never arrive, the film falls apart into readable blocks", async ({ page }) => {
  await page.route(SCRIPTS, (route) => route.abort());
  await page.goto("/");
  const armature = page.locator("[data-armature]");
  expect((await armature.boundingBox())!.y).toBeGreaterThanOrEqual(page.viewportSize()!.height * 0.95);
  for (const part of ["[data-vision]", "[data-one]", "[data-two]"]) await expect(page.locator(part)).toHaveCSS("opacity", "1", { timeout: 9000 });
  for (const step of await page.locator("[data-step]").all()) await expect(step).toHaveCSS("opacity", "1");
});

test("without JavaScript the landscapes show and the services are open", async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto("http://localhost:3100/");
  for (const video of await page.locator("video").all()) await expect(video).toBeHidden();
  await expect(page.getByText("We dig into your audience")).toBeVisible();
});

test("the nav stays readable over whatever passes under it", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(800);
  const luminance = (rgb: number[]) => rgb.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  for (const [selector, past] of [["#launch", 60], ["#film", page.viewportSize()!.height * 2.6], ["#solves [data-tile]", 40], ["#work li", 60]] as const) {
    await under(page, selector, past);
    await page.waitForTimeout(1200);
    const bar = page.locator("header").first();
    const text = luminance((await bar.evaluate((el) => getComputedStyle(el).color)).match(/[\d.]+/g)!.map(Number).slice(0, 3));
    const hide = await page.addStyleTag({ content: "header{visibility:hidden!important}" });
    const { data } = await sharp(await page.screenshot({ clip: { x: 16, y: 25, width: 110, height: 20 } })).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    await hide.evaluate((el) => (el as Element).remove());
    const ratios: number[] = [];
    for (let i = 0; i < data.length; i += 3) {
      const back = luminance([data[i], data[i + 1], data[i + 2]]);
      ratios.push((Math.max(text, back) + 0.05) / (Math.min(text, back) + 0.05));
    }
    ratios.sort((a, b) => a - b);
    expect(ratios[Math.floor(ratios.length * 0.05)], selector).toBeGreaterThanOrEqual(4.5);
  }
});
