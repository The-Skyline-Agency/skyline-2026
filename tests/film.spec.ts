import { expect, test, type Page } from "@playwright/test";
import { open } from "./open";

const NUMBERED = /\/film\/\w+\/\d{3}\.webp/;
const stage = (page: Page) => page.getByTestId("stage");
const goTo = (page: Page, viewports: number) => page.evaluate((v) => window.scrollTo({ top: v * innerHeight, behavior: "instant" }), viewports);

test("the preloader covers the page while the frames are on their way, with the still and the headline ready under it", async ({ page }) => {
  await page.route(NUMBERED, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await route.continue().catch(() => {});
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByTestId("preloader")).toBeVisible();
  await page.waitForTimeout(2500); // past the first whole S, when it would lift if nothing were missing
  await expect(page.getByTestId("preloader")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  const poster = stage(page).getByTestId("poster");
  await expect(poster).toBeVisible();
  expect(await poster.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("missing frames fall back to the closest one that loaded", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(NUMBERED, (route) => (/(001|017|243)\.webp/.test(route.request().url()) ? route.continue() : route.abort()));
  await page.goto("/");
  await goTo(page, 0.2);
  await expect(stage(page)).toHaveAttribute("data-frame", "17");
  expect(errors).toEqual([]);
});

test("the still steps aside once frames play, so it cannot show through the porthole", async ({ page }) => {
  await page.goto("/");
  await goTo(page, 2.3);
  await expect(stage(page)).toHaveAttribute("data-frame", /^2[23]\d$/);
  await expect(page.getByTestId("poster")).toBeHidden();
});

test("the film follows the scroll to its last frame and back", async ({ page }) => {
  await page.goto("/");
  await goTo(page, 2.5);
  await expect(stage(page)).toHaveAttribute("data-frame", "243");
  await goTo(page, 0);
  await expect(stage(page)).toHaveAttribute("data-frame", "1");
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
    page
      .getByTestId("frames")
      .evaluate((canvas: HTMLCanvasElement) => {
        const ratio = Math.min(devicePixelRatio, 2);
        return Math.max(Math.abs(canvas.width - canvas.clientWidth * ratio), Math.abs(canvas.height - canvas.clientHeight * ratio));
      });
  await expect.poll(gap).toBeLessThanOrEqual(1);
});

test("the capability rows open one at a time, from the keyboard too", async ({ page }) => {
  await open(page, "/#capabilities");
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
  await expect(list.getByText("From simple static sites")).toBeVisible();
  await expect(list.getByText("We launch new brands")).toBeHidden();
});

test("the porthole glass is cut out from frame 161, showing the stars behind", async ({ page }) => {
  await page.goto("/");
  /** Alpha at fractions of the frame, read from the shipped file. */
  const alpha = (set: string, frame: number, points: [number, number][]) =>
    page.evaluate(
      async ({ set, frame, points }) => {
        const image = await createImageBitmap(await (await fetch(`/film/${set}/${String(frame).padStart(3, "0")}.webp`)).blob());
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext("2d")!;
        context.drawImage(image, 0, 0);
        return points.map(([x, y]) => context.getImageData(Math.round(x * (image.width - 1)), Math.round(y * (image.height - 1)), 1, 1).data[3]);
      },
      { set, frame, points },
    );
  for (const set of ["desktop", "phone"]) {
    expect(await alpha(set, 101, [[0.02, 0.02], [0.5, 0.5]])).toEqual([255, 255]); // inside the station, whole
    // Glass between a card, a pen and a colour fan passing in front of it: only the glass goes. In pixels of the 1920 x 1080 take.
    const at = ([x, y]: number[]): [number, number] => [set === "desktop" ? x / 1919 : (x - 656) / 607, y / 1079];
    expect(await alpha(set, 191, [[1026, 508], [971, 478], [966, 543], [1046, 553]].map(at))).toEqual([0, 255, 255, 255]);
    expect(await alpha(set, 231, [[0.5, 0.5], [0.02, 0.02]])).toEqual([0, 255]); // the glass gone, the wall still there
    expect(await alpha(set, 243, [[0.5, 0.5], [0.2, 0.3], [0.8, 0.7], [0.02, 0.98]])).toEqual([0, 0, 0, 0]); // out in space
  }
  await expect(page.getByTestId("frames")).toHaveCSS("mix-blend-mode", "normal");
  await expect(page.locator("[data-loop]")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)"); // nothing behind the hole but the stars
});

test("the stars and Nova come in a little before the first slide's words", async ({ page, isMobile }) => {
  await page.goto("/");
  await goTo(page, 2.99); // where the words start to come in
  const opacity = (selector: string) => page.locator(selector).evaluate((el) => Number(getComputedStyle(el).opacity));
  await expect.poll(() => opacity("[data-loop]")).toBeLessThan(0.5); // the frames are mostly gone
  await expect.poll(() => opacity("[data-nova]")).toBeGreaterThan(0.5);
  if (!isMobile) await expect.poll(() => opacity("[data-one]")).toBeLessThan(0.05); // phones scroll the slides by, without fading them
});

test("the slides sit on near-black, with space over Earth's limb behind the stars", async ({ page }) => {
  await page.goto("/");
  await goTo(page, 3.25);
  await expect(page.locator("#film")).toHaveCSS("background-color", "rgb(13, 14, 19)");
  const earth = stage(page).locator("img[src*='/media/earth-limb']");
  await expect(earth).toBeVisible();
  await expect.poll(() => earth.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("both slides float on the scroll-driven starfield, with no landscape video", async ({ page }) => {
  await page.goto("/");
  const stars = page.locator("#film").getByTestId("starfield");
  const picture = () => stars.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  await goTo(page, 3.25);
  await expect(stars).toBeVisible();
  await expect(stage(page).locator("video[src*='/media/world-'], video[src*='/media/galaxy']")).toHaveCount(0);
  const before = await picture();
  await goTo(page, 4.1);
  await expect.poll(picture).not.toBe(before);
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the film becomes four plain blocks, one after the other", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("frames")).toHaveCount(0);
    const tops = await page.locator("[data-beat]").evaluateAll((blocks) => blocks.map((b) => Math.round(b.getBoundingClientRect().top)));
    expect(tops).toHaveLength(4);
    for (let i = 1; i < 4; i++) expect(tops[i]).toBeGreaterThan(tops[i - 1] + 300);
    for (const beat of await page.locator("[data-beat]").all()) await expect(beat).toHaveCSS("opacity", "1");
  });
});

test("Nova loads with the page, not when his slide comes up, so he is ready behind the frames", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("nova").locator("canvas")).toHaveCount(1, { timeout: 15_000 }); // still at the top
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("Nova waits behind the frames from the start, no fade, and stays afloat over both slides", async ({ page }) => {
  await open(page);
  const nova = page.getByTestId("nova");
  await goTo(page, 0.3);
  await expect(nova).toHaveCSS("opacity", "1"); // the frames hide him until the porthole opens
  const [his, theirs] = await page.evaluate(() => [document.querySelector("[data-nova]")!, document.querySelector("[data-beat=hero] > div")!].map((el) => Number(getComputedStyle(el).zIndex)));
  expect(his).toBeLessThan(theirs);
  await goTo(page, 3.25);
  await expect(nova).toHaveCSS("opacity", "1");
  await expect(nova.locator("canvas")).toBeVisible();
  await expect(nova.locator("img")).toHaveCount(0); // no still picture
  const view = page.viewportSize()!;
  // The middle 60% of a wide screen; the whole width of a phone, which has no room to spare.
  const width = view.width >= 1000 ? view.width * 0.6 : view.width;
  // He grows with the porthole, a frame or two after the scroll.
  await expect.poll(async () => Math.abs((await nova.boundingBox())!.width - width)).toBeLessThanOrEqual(1);
  const box = (await nova.boundingBox())!;
  expect(Math.abs(box.x - (view.width - width) / 2)).toBeLessThanOrEqual(1);
  expect(Math.round(box.height)).toBe(view.height);
  await goTo(page, 4.1);
  await expect(nova).toHaveCSS("opacity", "1");
  await expect(nova.locator("canvas")).toBeVisible();
  // The services stay clickable through him.
  const first = page.getByTestId("capabilities-list").getByRole("button").first();
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
});

test("the services slide has no fog over it", async ({ page }) => {
  await page.goto("/");
  await goTo(page, 4.1);
  const two = page.locator('[data-beat="world-two"]');
  await expect(two.locator("[data-mist]")).toHaveCount(0);
  await expect(two.locator('[class*="linear-gradient"]')).toHaveCount(0);
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("Nova is left out", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByTestId("nova").locator("canvas, img")).toHaveCount(0);
  });
});

test("Take flight and both scroll cues fly to the next slide, then leave the reader to scroll", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/, { timeout: 30_000 });
  for (const [button, slide] of [["Take flight", "vision"], ["Continue", "world-one"], ["Continue", "capabilities"]]) {
    const from = button === "Continue" && slide === "world-one" ? "[data-beat=vision]" : slide === "capabilities" ? "[data-beat=world-one]" : "body";
    await page.locator(from).getByRole("link", { name: button }).click();
    await expect(page.locator(slide === "capabilities" ? "#capabilities" : `[data-beat=${slide}] h2`).first()).toBeInViewport({ timeout: 12_000 });
    await expect(async () => {
      const y = await page.evaluate(() => scrollY);
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => scrollY)).toBe(y);
      expect(y).toBeGreaterThan(0);
    }).toPass({ timeout: 12_000 });
  }
});
