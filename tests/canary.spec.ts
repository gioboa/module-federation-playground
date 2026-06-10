import { expect, price, test, traffic } from "./helpers.ts";

test("swaps the pricing release in both of its hosts", async ({ page }) => {
  await page.goto("/#dates");
  const stable = await price(page);
  await expect(page.getByRole("rowheader", { name: "Return from Roma" })).toBeVisible();

  const loaded = traffic(page);
  await page.getByRole("checkbox", { name: /next price list/ }).click();
  await expect(page.getByRole("caption")).toContainText("next release");
  await expect(page.getByRole("rowheader", { name: "Return from Roma" })).toHaveCount(0);
  const canary = await price(page);
  expect(canary).toBeLessThan(stable);
  await expect(page.getByRole("row", { name: /^Total/ })).toContainText(canary.toFixed(2));
  expect(loaded("canary")).toBe(true);
  expect(loaded("pricing")).toBe(false);

  await page.getByRole("checkbox", { name: /next price list/ }).click();
  await expect(page.getByRole("rowheader", { name: "Return from Roma" })).toBeVisible();
  expect(await price(page)).toBe(stable);
});
