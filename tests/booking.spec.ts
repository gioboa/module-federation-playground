import { expect, price, test } from "./helpers.ts";

test("shows the same total in Alpine and in Mithril", async ({ page }) => {
  await page.goto("/#dates");
  const shell = await price(page);
  const row = page.getByRole("row", { name: /^Total/ });
  await expect(row).toContainText(shell.toFixed(2));
  await page.getByRole("checkbox", { name: /Zero excess/ }).check();
  await expect.poll(() => price(page)).toBeCloseTo(shell + 42, 2);
  await expect(row).toContainText((shell + 42).toFixed(2));
});

