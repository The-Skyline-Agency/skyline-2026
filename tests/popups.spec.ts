import { expect, test, type Page } from "@playwright/test";
import { open } from "./open";

const popup = (page: Page) => page.locator("dialog[aria-labelledby=lead-title]");
const notice = (page: Page) => page.getByRole("region", { name: "Cookies and privacy" });
const footerTalk = (page: Page) => page.locator("footer a[data-lead]").first();
/** The mouse leaving the page through the top of the window. */
const leave = (page: Page) => page.evaluate(() => void document.documentElement.dispatchEvent(new MouseEvent("mouseout", { bubbles: true, clientY: -1 })));
const readOn = (page: Page) => page.evaluate(() => scrollTo({ top: innerHeight * 1.5, behavior: "instant" }));

test.describe("contact popup", () => {
  test("opens from the hero, checks the form, says thank you, and gives focus back", async ({ page }) => {
    await open(page);
    const talk = page.locator("[data-hero] a[data-lead]");
    await talk.click();
    const form = popup(page);
    await expect(form.getByRole("heading", { name: "Tell Us Where You Want to Go" })).toBeVisible();
    await form.getByRole("button", { name: "Send it" }).click();
    await expect(form.getByText("Message received")).toHaveCount(0); // the name is missing
    await form.getByLabel("Name").fill("Test Person");
    await form.getByLabel("Email", { exact: true }).fill("test@example.com");
    await form.getByText("Website", { exact: true }).click();
    await expect(form.getByRole("checkbox", { name: "Website" })).toBeChecked();
    await form.getByLabel("Tell us about the project").fill("A new site");
    await expect(form.getByRole("checkbox", { name: /Email me news/ })).not.toBeChecked();
    await form.getByRole("button", { name: "Send it" }).click();
    await expect(form.getByRole("heading", { name: "Message received" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(form).toBeHidden();
    await expect(talk).toBeFocused();
  });

  test("holds the page behind it, fits the window, and keeps what was typed", async ({ page, isMobile }) => {
    await page.goto("/products");
    await footerTalk(page).click();
    const form = popup(page);
    await form.getByLabel("Name").fill("Test Person");
    await page.waitForTimeout(400); // the entrance
    const before = await page.evaluate(() => scrollY);
    if (!isMobile) {
      await page.mouse.move(5, 5);
      await page.mouse.wheel(0, -600);
      await page.waitForTimeout(400);
    }
    expect(await page.evaluate(() => scrollY)).toBe(before);
    const box = (await form.boundingBox())!;
    const { width, height } = page.viewportSize()!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    expect(await form.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    await form.getByRole("button", { name: "Close" }).click();
    await expect(form).toBeHidden();
    await footerTalk(page).click();
    await expect(form.getByLabel("Name")).toHaveValue("Test Person");
  });

  test("the phone menu hands over to it", async ({ page, isMobile }) => {
    test.skip(!isMobile);
    await page.goto("/products");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Let's talk" }).click();
    await expect(popup(page)).toBeVisible();
    await expect(page.locator("dialog[aria-label=Menu]")).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflowY)).toBe("hidden");
  });

  test("the exit form comes once a visit, and not before the first screen is read", async ({ page }) => {
    await page.goto("/products");
    await page.waitForTimeout(500);
    await leave(page);
    await expect(popup(page)).toBeHidden();
    await readOn(page);
    await leave(page);
    await expect(popup(page).getByRole("heading", { name: "Leaving Orbit With a Question?" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(popup(page)).toBeHidden();
    await leave(page);
    await expect(popup(page)).toBeHidden();
    await page.reload();
    await page.waitForTimeout(500);
    await readOn(page);
    await leave(page);
    await expect(popup(page)).toBeHidden();
  });

  test("without JavaScript the button is an email link", async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    await page.goto("http://localhost:3100/products");
    await expect(footerTalk(page)).toHaveAttribute("href", /^mailto:/);
  });
});

test.describe("cookie notice", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("asks once, remembers the answer, and comes back from the footer", async ({ page }) => {
    const stored = () => page.evaluate(() => localStorage.getItem("skyline-consent"));
    await page.goto("/products");
    await notice(page).getByRole("button", { name: "Decline" }).click();
    await expect(notice(page)).toHaveCount(0);
    expect(await stored()).toMatch(/^denied:\d+$/);
    await page.reload();
    await page.waitForTimeout(500);
    await expect(notice(page)).toHaveCount(0);
    await page.getByRole("button", { name: "Cookie settings" }).click();
    await notice(page).getByRole("button", { name: "Accept" }).click();
    await expect(notice(page)).toHaveCount(0);
    expect(await stored()).toMatch(/^granted:\d+$/);
  });

  test("a Global Privacy Control signal is taken as a no", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
    await page.goto("/products");
    await page.waitForTimeout(500);
    await expect(notice(page)).toHaveCount(0);
  });
});

test("the contact popup's video loads and plays only while it is open", async ({ page, isMobile }) => {
  const asked: string[] = [];
  page.on("request", (request) => asked.push(new URL(request.url()).pathname));
  await open(page);
  expect(asked).not.toContain("/media/popup-astronaut.mp4");
  const video = page.locator("dialog video");
  await page.locator("footer a[data-lead]").first().evaluate((link: HTMLElement) => link.click());
  await expect(page.getByRole("dialog")).toBeVisible();
  if (isMobile) return expect(video).toBeHidden();
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.currentTime)).toBeGreaterThan(0.2);
  expect(await video.evaluate((el: HTMLVideoElement) => el.loop)).toBe(true);
  await page.getByRole("button", { name: "Close" }).click();
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) => el.paused)).toBe(true);
});
