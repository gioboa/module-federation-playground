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

test("finds the cheapest hour", async ({ page }) => {
  await page.goto("/#dates");
  const before = await price(page);
  await page.getByRole("button", { name: /^Cheapest/ }).click();
  await expect.poll(() => price(page)).toBeLessThan(before);
  const cheapest = await price(page);
  const labels = await page
    .getByRole("radiogroup", { name: "Pickup hour" })
    .getByRole("radio")
    .evaluateAll((bars) => bars.map((bar) => bar.getAttribute("aria-label")!));
  expect(labels).toHaveLength(24);
  const prices = labels.map((label) => Number(label.split("€")[1].replace(",", "")));
  expect(Math.min(...prices)).toBe(cheapest);
});

test("changes the length of the rental", async ({ page }) => {
  await page.goto("/#dates");
  await page.getByRole("slider", { name: "Days" }).fill("10");
  await expect(page.getByRole("rowheader", { name: "Lepre, 10 days" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "10 days, -20%" })).toBeVisible();
});

test("keeps the trip after a reload", async ({ page }) => {
  await page.goto("/#dates");
  await page.getByRole("radiogroup", { name: "Pickup day" }).getByRole("radio").nth(5).click();
  await page.getByRole("radio", { name: /^17:00/ }).click();
  const total = await price(page);
  await page.reload();
  await expect(page.getByRole("radio", { name: /^17:00/ })).toBeChecked();
  expect(await price(page)).toBe(total);
});

test("ignores a saved trip that was tampered with", async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("casello:trip", '{"from":"<img>","car":"__proto__","days":1e9,"ticket":"<b>"}'),
  );
  await page.goto("/#key");
  await expect(page.getByRole("heading", { name: "No ticket yet" })).toBeVisible();
  await expect(page.getByRole("complementary")).toContainText("Milano to Roma");
});
