import { expect, test, type Page } from "@playwright/test";
import { open } from "./open";

const ACCENT = "rgb(195, 242, 107)";
/** Puts the top of an element at the top of the window, plus some viewports. */
const goTo = (page: Page, selector: string, viewports = 0) =>
  page.locator(selector).evaluate((el, v) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + v * innerHeight, behavior: "instant" }), viewports);

test.describe("services", () => {
  test("each card is one link to the capabilities", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator("#services a");
    await expect(cards).toHaveCount(2);
    for (const card of await cards.all()) await expect(card).toHaveAttribute("href", "#capabilities");
  });

  test("an accent circle grows from the arrow to fill a card on hover and on keyboard focus", async ({ page, isMobile }) => {
    await page.goto("/");
    const cards = page.locator("#services a");
    await cards.first().scrollIntoViewIfNeeded();
    const fill = (i: number) => cards.nth(i).locator("[data-fill]");
    await expect(fill(0)).toHaveCSS("background-color", ACCENT);
    await expect(fill(0)).toHaveCSS("clip-path", /^circle\(0px at/);
    if (!isMobile) {
      await cards.first().hover();
      await expect(fill(0)).toHaveCSS("clip-path", /^circle\(150% at/);
    }
    await cards.first().focus();
    await page.keyboard.press("Tab");
    await expect(cards.nth(1)).toBeFocused();
    await expect(fill(1)).toHaveCSS("clip-path", /^circle\(150% at/);
  });
});

test("about is an ordered list of four", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#about ol > li")).toHaveCount(4);
});

test.describe("approach", () => {
  test("is five viewports tall, the last one under the collage, and shows one step at a time", async ({ page }) => {
    await page.goto("/");
    const height = await page.locator("#approach").evaluate((el) => el.getBoundingClientRect().height / innerHeight);
    expect(height).toBeCloseTo(5, 1);
    // The collage slides up over the last step, which holds still, like Services over the film.
    const overlap = await page.evaluate(() => (document.querySelector("#approach")!.getBoundingClientRect().bottom - document.querySelector("#solves")!.getBoundingClientRect().top) / innerHeight);
    expect(overlap).toBeCloseTo(1, 1);
    const steps = page.locator("[data-step]");
    await expect(steps).toHaveCount(4);
    for (let active = 0; active < 4; active++) {
      await goTo(page, "#approach", active);
      for (let i = 0; i < 4; i++) {
        // The pieces of a step fade, not the step itself: its heading stands for them.
        await expect(steps.nth(i).getByRole("heading")).toHaveCSS("opacity", i === active ? "1" : "0");
        await expect(steps.nth(i)).toHaveCSS("pointer-events", i === active ? "auto" : "none");
      }
    }
  });

  for (const [anchor, step] of [["approach-design", 1], ["approach-growth", 2]] as const) {
    test(`#${anchor} lands on its step`, async ({ page }) => {
      await page.goto(`/#${anchor}`);
      const target = page.locator("[data-step]").nth(step);
      await expect(target).toHaveCSS("opacity", "1");
      await expect(target).toBeInViewport({ ratio: 0.9 });
    });
  }
});

test.describe("collage", () => {
  for (const width of [1000, 1440, 1920]) {
    test(`tiles rest clear of the text at ${width} wide`, async ({ page, isMobile }) => {
      test.skip(!!isMobile);
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      await goTo(page, "#solves", -0.6);
      expect(await overflow()).toBeLessThanOrEqual(0);
      // The tiles have landed once the middle of the section is at the middle of the window.
      await page.locator("#solves").evaluate((el) => {
        const { top, height } = el.getBoundingClientRect();
        window.scrollTo({ top: scrollY + top + (height - innerHeight) / 2, behavior: "instant" });
      });
      await page.waitForTimeout(300);
      const tiles = page.locator("#solves [data-tile]");
      await expect(tiles).toHaveCount(9);
      const copy = (await page.locator("#solves [data-copy]").boundingBox())!;
      for (const tile of await tiles.all()) {
        const box = (await tile.boundingBox())!;
        const apart = box.x + box.width <= copy.x || box.x >= copy.x + copy.width || box.y + box.height <= copy.y || box.y >= copy.y + copy.height;
        expect(apart, `tile at ${Math.round(box.x)},${Math.round(box.y)}`).toBe(true);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
      expect(await overflow()).toBeLessThanOrEqual(0);
    });
  }
});

test.describe("work", () => {
  test("the buttons move one card and stop at the ends", async ({ page }) => {
    await open(page);
    const slider = page.getByTestId("slider");
    const previous = page.getByRole("button", { name: "Previous project" });
    const next = page.getByRole("button", { name: "Next project" });
    await slider.scrollIntoViewIfNeeded();
    await expect(previous).toBeDisabled();
    await next.click();
    await expect(previous).toBeEnabled();
    await expect(slider.getByRole("listitem").nth(1)).toBeInViewport({ ratio: 0.5 });
    await page.waitForTimeout(700);
    await next.click();
    await expect(next).toBeDisabled();
    await previous.click();
    await expect(next).toBeEnabled();
  });

  test("the slider also moves from the keyboard", async ({ page }) => {
    await page.goto("/");
    const slider = page.getByTestId("slider");
    await slider.scrollIntoViewIfNeeded();
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => slider.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test("projects open the live site in a new tab, except the one without an address", async ({ page }) => {
    await page.goto("/");
    const links = page.locator("#work a");
    await expect(links).toHaveCount(2); // the case studies only: the old More work grid is now News
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    }
    await expect(page.locator("#work a", { hasText: "Dymatize" })).toHaveCount(0);
  });

  test("#work shows its heading below the nav", async ({ page }) => {
    await page.goto("/#work");
    const heading = page.locator("#work").getByRole("heading", { level: 2 });
    await expect(heading).toBeInViewport();
    await expect.poll(async () => (await heading.boundingBox())!.y).toBeGreaterThan(70);
  });
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("approach steps stack and collage tiles sit still", async ({ page }) => {
    await page.goto("/");
    const steps = page.locator("[data-step]");
    const tops: number[] = [];
    for (const step of await steps.all()) {
      await expect(step).toHaveCSS("opacity", "1");
      tops.push((await step.boundingBox())!.y);
    }
    for (let i = 1; i < 4; i++) expect(tops[i]).toBeGreaterThan(tops[i - 1] + 200);
    for (const tile of await page.locator("#solves [data-tile]").all()) await expect(tile).toHaveCSS("transform", "none");
  });
});

test.describe("pixel seams", () => {
  /** How many of an edge's cells show. */
  const shown = (page: Page, id: string) =>
    page.locator(`#${id} [data-pixel-edge] > *`).evaluateAll((cells) => cells.filter((cell) => getComputedStyle(cell).opacity === "1").length);
  /** Puts the top of a section `at` of the way down the window. */
  const seamAt = (page: Page, id: string, at: number) =>
    page.locator(`#${id}`).evaluate((el, a) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - a * innerHeight, behavior: "instant" }), at);

  for (const id of ["services", "solves"]) {
    test(`the top of ${id} breaks into square pixels of its own colour that fill in as it rises`, async ({ page, isMobile }) => {
      await page.goto("/");
      const edge = page.locator(`#${id} [data-pixel-edge]`);
      const cells = edge.locator("> *");
      const [columns, rows] = isMobile ? [8, 9] : [17, 6]; // enough rows that its top thins out into scattered pixels
      const total = columns * rows;
      await expect(cells).toHaveCount(total);
      const across = await cells.first().evaluate((cell) => cell.parentElement!.clientWidth / cell.clientWidth);
      expect(Math.round(across)).toBe(columns);
      // It sits on the seam, above the section, in the section's colour, in square cells.
      const [edgeBox, sectionBox, cell] = await Promise.all([edge.boundingBox(), page.locator(`#${id}`).boundingBox(), cells.first().boundingBox()]);
      expect(Math.abs(edgeBox!.y + edgeBox!.height - sectionBox!.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(cell!.width - cell!.height)).toBeLessThanOrEqual(1);
      const colour = await page.locator(`#${id}`).evaluate((el) => getComputedStyle(el).backgroundColor);
      await expect(cells.first()).toHaveCSS("background-color", colour);
      await seamAt(page, id, 1.05); // still below the window
      await expect.poll(() => shown(page, id)).toBe(0);
      await seamAt(page, id, 0.75); // on its way up: ragged
      await expect.poll(() => shown(page, id)).toBeGreaterThan(0);
      expect(await shown(page, id)).toBeLessThan(total);
      // While any of the band is on screen it stays broken, so its top line never shows.
      await page.locator(`#${id}`).evaluate((el, band) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - band - 0.02 * innerHeight, behavior: "instant" }), edgeBox!.height);
      await page.waitForTimeout(200);
      expect(await shown(page, id)).toBeLessThan(total);
      await page.locator(`#${id}`).evaluate((el, band) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - band + 2, behavior: "instant" }), edgeBox!.height);
      await expect.poll(() => shown(page, id)).toBe(total); // solid only once its top has left the window
    });
  }

  test("with reduced motion the seams stay straight", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const id of ["services", "solves"]) {
      await seamAt(page, id, 0.5);
      await page.waitForTimeout(200);
      expect(await shown(page, id)).toBe(0);
    }
  });
});

test("client logos fly out around pinned words, and back in when the scroll turns", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/, { timeout: 30_000 });
  const section = page.locator("#clients");
  const at = async (share: number) => {
    await section.evaluate((el, share) => {
      const top = el.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (el.clientHeight - innerHeight) * share, behavior: "instant" });
    }, share);
    await page.waitForTimeout(300);
    return section.evaluate((el) => ({
      words: Math.round(el.querySelector("h2")!.getBoundingClientRect().top),
      out: [...el.querySelectorAll("[data-logo]")].flatMap((logo, i) => (Number(getComputedStyle(logo).opacity) > 0.1 ? [`${i}:${Math.round(logo.getBoundingClientRect().width)}`] : [])),
    }));
  };
  expect((await at(0)).out).toEqual([]); // the words pin alone,
  expect((await at(0.05)).out).toEqual([]); // and stay alone with the stars for a moment
  const early = await at(0.3);
  const late = await at(0.7);
  expect(early.out.length).toBeGreaterThan(2);
  expect(late.words).toBe(early.words);
  expect(late.out).not.toEqual(early.out);
  expect(await at(0.3)).toEqual(early);
});

test.describe("client logos with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("are a plain grid with every logo named", async ({ page }) => {
    await page.goto("/");
    const logos = page.locator("#clients [data-logo]");
    await expect(logos).toHaveCount(37);
    for (const logo of await logos.all()) await expect(logo).toHaveCSS("opacity", "1");
    await expect(page.locator("#clients img:not([alt]), #clients img[alt='']")).toHaveCount(0);
  });
});

test("the stars behind the logos fade in until the words pin, and out once they let go", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/, { timeout: 30_000 });
  const glow = async (edge: "top" | "bottom", screens: number) => {
    await page.locator("#clients").evaluate((el, [edge, screens]) => {
      const box = el.getBoundingClientRect();
      scrollTo({ top: scrollY + (edge === "top" ? box.top : box.bottom - innerHeight) + Number(screens) * innerHeight, behavior: "instant" });
    }, [edge, screens]);
    await page.waitForTimeout(300);
    return Number(await page.locator("[data-stars]").evaluate((el) => getComputedStyle(el).opacity));
  };
  expect(await glow("top", -0.75)).toBe(0);
  expect(await glow("top", -0.35)).toBeCloseTo(0.25, 1);
  expect(await glow("top", 0)).toBeCloseTo(1, 1);
  expect(await glow("bottom", -1)).toBe(1);
  expect(await glow("bottom", 0.3)).toBeCloseTo(0.5, 1);
  expect(await glow("bottom", 0.7)).toBe(0);
  expect(await glow("top", 1)).toBe(1); // and back again
});

test("the footer logo is particles: the mouse opens a hole, and they come back", async ({ page, isMobile }) => {
  test.skip(isMobile, "no mouse");
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-loading", /.*/, { timeout: 30_000 });
  const logo = page.getByTestId("particle-wordmark");
  await expect(logo.getByRole("img", { name: "Skyline" })).toHaveCount(1);
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(500);
  const box = (await logo.boundingBox())!;
  // On the L's stem
  const spot = { x: box.width * 0.5, y: box.height * 0.5 };
  const ink = () =>
    logo.locator("canvas").evaluate((el: HTMLCanvasElement, { x, y }) => {
      const canvas = el.getBoundingClientRect();
      const logo = el.parentElement!.getBoundingClientRect();
      const scale = el.width / canvas.width;
      const { data } = el.getContext("2d")!.getImageData((logo.left - canvas.left + x - 20) * scale, (logo.top - canvas.top + y - 20) * scale, 40 * scale, 40 * scale);
      return data.filter((value, i) => i % 4 === 3 && value > 60).length;
    }, spot);
  expect(await ink()).toBeGreaterThan(200);
  await page.mouse.move(box.x + spot.x, box.y + spot.y, { steps: 5 });
  await expect.poll(ink).toBeLessThan(20);
  await page.mouse.move(5, 5);
  await expect.poll(ink).toBeGreaterThan(200);
});
