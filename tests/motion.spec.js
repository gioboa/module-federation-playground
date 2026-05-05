import { test, expect } from "@playwright/test";
test("tour advances and stops on manual navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await page.getByText("Start tour").click();
  await expect(page.locator("h1")).toHaveText("Uranus", { timeout: 9000 });
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("h1")).toHaveText("Neptune");
  await expect(page.getByText("Start tour")).toBeVisible();
});
test("system motion preference and manual override", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  const planet = page.locator(".satellite");
  await expect(planet).toHaveCSS("transform", "none");
  await page.getByLabel("About Orbit").click();
  await page.getByLabel("Ambient motion").check();
  await page.keyboard.press("Escape");
  await expect(planet).toHaveCSS("transform", /matrix/);
});
