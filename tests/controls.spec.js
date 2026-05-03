import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
});
test("keyboard navigation pauses while the help dialog is open", async ({
  page,
}) => {
  await page.getByLabel("About Orbit").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await page.keyboard.press("Escape");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("h1")).toHaveText("Jupiter");
});
test("every planet has a lit surface and one active dock button", async ({
  page,
}) => {
  for (const name of [
    "Uranus",
    "Neptune",
    "Mercury",
    "Venus",
    "Earth",
    "Mars",
    "Jupiter",
    "Saturn",
  ]) {
    await page.getByLabel("Next planet").click();
    await expect(page.locator("h1")).toHaveText(name);
    await expect(page.locator("#dock [aria-pressed=true]")).toHaveText(name);
    const lit = await page.locator("#scene canvas").evaluate((el) => {
      const [r, g, b, a] = el
        .getContext("2d")
        .getImageData(425, 425, 1, 1).data;
      return a === 255 && Math.max(r, g, b) > 40;
    });
    expect(lit, name).toBe(true);
  }
});
test("zoom reaches both limits and resets on planet change", async ({
  page,
}) => {
  const plus = page.getByLabel("Zoom in"),
    minus = page.getByLabel("Zoom out");
  for (let i = 0; i < 5; i++) await plus.click();
  await expect(plus).toBeDisabled();
  for (let i = 0; i < 8; i++) await minus.click();
  await expect(minus).toBeDisabled();
  await page.getByLabel("Previous planet").click();
  await expect(page.locator("#scene canvas")).toHaveAttribute(
    "style",
    /scale\(1\)/,
  );
  await expect(minus).toBeEnabled();
});
