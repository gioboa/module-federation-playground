import { book, expect, test } from "./helpers.ts";

test("prints a ticket with a barcode", async ({ page }) => {
  await book(page);
  await expect(page.getByRole("img", { name: /^Barcode [2-9A-Z]{4}-[2-9A-Z]{4}$/ })).toBeVisible();
  await expect(page.locator("main")).toContainText("Lepre");
});

test("unlocks after a long press only", async ({ page }) => {
  await book(page);
  const status = page.locator("main").getByRole("status");
  const box = (await page.getByRole("button", { name: "Hold to unlock" }).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(300);
  await page.mouse.up();
  await page.waitForTimeout(900);
  await expect(status).toHaveText("Locked");
  await page.mouse.down();
  await expect(status).toHaveText("Unlocked. Have a good trip");
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Hold to lock" })).toBeVisible();
});

test("unlocks from the keyboard", async ({ page }) => {
  await book(page);
  await page.getByRole("button", { name: "Hold to unlock" }).focus();
  await page.keyboard.down("Space");
  await expect(page.locator("main").getByRole("status")).toHaveText(/^Unlocked/);
  await page.keyboard.up("Space");
});

test("cancels the ticket when the trip changes", async ({ page }) => {
  await book(page);
  await page.getByRole("link", { name: "Car", exact: true }).click();
  await page.getByRole("radio", { name: /Volpe/ }).click();
  await page.getByRole("link", { name: "Key", exact: true }).click();
  await expect(page.getByRole("heading", { name: "No ticket yet" })).toBeVisible();
});
