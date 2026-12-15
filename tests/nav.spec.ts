import { expect, test } from "@playwright/test";

test.describe("wide screens", () => {
  test.skip(({ isMobile }) => !!isMobile);

  test("a dropdown opens from the keyboard and Escape gives focus back", async ({ page }) => {
    await page.goto("/");
    const services = page.getByRole("button", { name: "Services" });
    const item = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Launch a brand" });
    await expect(item).toBeHidden();
    await services.focus();
    await page.keyboard.press("Enter");
    await expect(services).toHaveAttribute("aria-expanded", "true");
    await expect(item).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(item).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(services).toBeFocused();
    await expect(services).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("ArrowDown");
    await expect(item).toBeFocused();
  });

  test("a dropdown opens on hover and closes when the pointer leaves", async ({ page }) => {
    await page.goto("/");
    const item = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Case studies" });
    await page.getByRole("button", { name: "Work" }).hover();
    await expect(item).toBeVisible();
    await page.mouse.move(700, 700);
    await expect(item).toBeHidden();
  });
});

test.describe("phones", () => {
  test.skip(({ isMobile }) => !isMobile);

  test("the menu traps focus and locks scroll, and a link closes it and lands below the bar", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await page.mouse.wheel(0, 600);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    for (let i = 0; i < 16; i++) await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !document.activeElement || document.activeElement === document.body || !!document.activeElement.closest("dialog"))).toBe(true);
    await menu.getByRole("link", { name: "Case studies" }).click();
    await expect(menu).toBeHidden();
    const top = () => page.locator("#work").evaluate((el) => Math.round(el.getBoundingClientRect().top));
    await expect.poll(top).toBeLessThanOrEqual(72);
    expect(await top()).toBeGreaterThanOrEqual(0);
  });
});
