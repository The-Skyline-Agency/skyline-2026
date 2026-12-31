import { expect, test, type Page } from "@playwright/test";
import { open } from "./open";

const covered = (page: Page) => page.evaluate(() => document.querySelector("[data-page-cover]")!.matches(":popover-open"));

test("pixels cover the page, and clear from the next one", async ({ page, isMobile }) => {
  await open(page);
  // Note on the next page whether it opened covered, before anything ran.
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => Object.assign(window, { openedCovered: "arriving" in document.documentElement.dataset })));
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  else await page.getByRole("button", { name: "About" }).hover();
  await page.getByRole("link", { name: "Our products" }).first().click();
  await expect.poll(() => covered(page)).toBe(true);
  await expect(page).toHaveURL(/\/products$/);
  expect(await page.evaluate(() => (window as unknown as { openedCovered: boolean }).openedCovered)).toBe(true);
  await expect.poll(() => covered(page)).toBe(false);
  await expect(page.locator("html")).not.toHaveAttribute("data-arriving");
  // A plain reload is not an arrival.
  await page.reload();
  expect(await page.evaluate(() => (window as unknown as { openedCovered: boolean }).openedCovered)).toBe(false);
});

test("the pixels stay until the homepage is ready, and the logo never shows", async ({ page }) => {
  await page.addInitScript(() => {
    const logo = () => {
      if (document.querySelector<HTMLElement>("[data-testid=preloader]")?.checkVisibility()) Object.assign(window, { sawLogo: true });
      requestAnimationFrame(logo);
    };
    logo();
  });
  await page.goto("/products");
  // One frame is held back, so the homepage cannot be ready.
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/film\/\w+\/001\.webp/, async (route) => {
    await held;
    await route.continue().catch(() => {});
  });
  await page.getByRole("link", { name: "Skyline, home" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(2500);
  expect(await covered(page)).toBe(true);
  await expect(page.locator("html")).toHaveAttribute("data-loading");
  release();
  await expect.poll(() => covered(page), { timeout: 15_000 }).toBe(false);
  await expect(page.locator("html")).not.toHaveAttribute("data-loading");
  await expect(page.locator("h1").first()).toBeVisible();
  expect(await page.evaluate(() => "sawLogo" in window)).toBe(false);
});

test("a link to the homepage starts loading it when pointed at", async ({ page, isMobile }) => {
  const asked = new Set<string>();
  page.on("request", (request) => asked.add(new URL(request.url()).pathname));
  await page.goto("/products");
  await page.waitForTimeout(500);
  expect([...asked].filter((path) => path.startsWith("/film/"))).toEqual([]);
  const home = page.getByRole("link", { name: "Skyline, home" });
  if (isMobile) await home.dispatchEvent("pointerdown");
  else await home.hover();
  const frames = isMobile ? 122 : 243;
  await expect.poll(() => [...asked].filter((path) => /^\/film\/\w+\/\d+\.webp$/.test(path)).length, { timeout: 15_000 }).toBeGreaterThanOrEqual(frames);
  await expect.poll(() => asked.has("/media/footer.mp4") && asked.has("/models/nova.glb"), { timeout: 15_000 }).toBe(true);
  await expect(page).toHaveURL(/\/products$/);
});

test("a page kept by the browser uncovers when the visitor comes back", async ({ page }) => {
  await page.goto("/products");
  // A page fetched on hover would skip the answer below.
  await page.evaluate(() => document.querySelector('script[type="speculationrules"]')!.remove());
  // An empty answer leaves the visitor on this page, covered, as the browser would have kept it.
  await page.route((url) => url.pathname === "/", (route) => route.fulfill({ status: 204 }));
  await page.getByRole("link", { name: "Skyline, home" }).click({ noWaitAfter: true });
  await page.waitForTimeout(1200);
  expect(page.url()).toMatch(/\/products$/);
  expect(await covered(page)).toBe(true);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await expect.poll(() => covered(page)).toBe(false);
});

test("the back button lands on an uncovered page", async ({ page }) => {
  await page.goto("/products");
  await page.getByRole("link", { name: "Skyline, home" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId("preloader")).toHaveCount(0, { timeout: 15_000 });
  await page.goBack();
  await expect(page).toHaveURL(/\/products$/);
  await expect.poll(() => covered(page)).toBe(false);
  await expect(page.locator("html")).not.toHaveAttribute("data-arriving");
  await expect(page.locator("h1")).toBeVisible();
});

test("reduced motion goes straight there", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/products");
  await page.getByRole("link", { name: "Skyline, home" }).click();
  expect(await covered(page).catch(() => false)).toBe(false);
  await expect(page).toHaveURL(/\/$/);
});
