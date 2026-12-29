import { expect, type Page } from "@playwright/test";

/** Opens a page and waits for the preloader to lift. Until then it holds the scroll and takes every click. */
export async function open(page: Page, path = "/") {
  await page.goto(path);
  await expect(page.getByTestId("preloader")).toHaveCount(0, { timeout: 15_000 });
}
