import type { Page } from "@playwright/test";
import { expect, test } from "./helpers.ts";

// Without a GPU every pixel is drawn by the processor, so keep the canvas small.
test.use({ viewport: { width: 700, height: 900 } });

/** The canvas, or a skip where the browser has no WebGL 2. */
async function stage(page: Page) {
  await page.goto("/#car");
  const canvas = page.locator("canvas[data-ready]");
  const fallback = page.getByText("needs WebGL 2");
  await expect(canvas.or(fallback)).toBeVisible();
  test.skip(await fallback.isVisible(), "This browser has no WebGL 2 here");
  return canvas;
}

test("draws every car of the fleet", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const canvas = await stage(page);
  const pictures = new Set<string>();
  const cars = page.getByRole("radiogroup", { name: "Car" }).getByRole("radio");
  await expect(cars).toHaveCount(8);
  for (const car of await cars.all()) {
    await car.click();
    await page.waitForTimeout(300);
    pictures.add((await canvas.screenshot()).toString("base64"));
  }
  expect(pictures.size).toBe(8);
});

test("paints the car", async ({ page }) => {
  await page.goto("/#car");
  await page.getByRole("radio", { name: "Lago" }).click();
  await expect(page.getByRole("radio", { name: "Lago" })).toBeChecked();
  // Another car arrives in its own colour.
  await page.getByRole("radio", { name: /Ghiro/ }).click();
  await expect(page.getByRole("radio", { name: "Sole" })).toBeChecked();
});

test("turns the car by dragging", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const canvas = await stage(page);
  await page.waitForTimeout(800);
  const before = await canvas.screenshot();
  await page.mouse.move(300, 420);
  await page.mouse.down();
  await page.mouse.move(420, 420, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  expect((await canvas.screenshot()).equals(before)).toBe(false);
});
