import { book, expect, test } from "./helpers.ts";

test("prints a ticket with a barcode", async ({ page }) => {
  await book(page);
  await expect(page.getByRole("img", { name: /^Barcode [2-9A-Z]{4}-[2-9A-Z]{4}$/ })).toBeVisible();
  await expect(page.locator("main")).toContainText("Lepre");
});

