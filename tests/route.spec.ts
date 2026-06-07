import { expect, price, station, test } from "./helpers.ts";

test("plans a route by choosing two stations", async ({ page }) => {
  await page.goto("/");
  await station(page, "Venezia").click();
  await station(page, "Napoli").click();
  await expect(page.getByRole("complementary")).toContainText("Venezia to Napoli");
  const directions = page.getByRole("list", { name: "Directions" }).getByRole("listitem");
  await expect(directions).toHaveText([/A13.*Bologna/, /A1.*Firenze/, /A1.*Roma/, /A1.*Napoli/]);
  await expect(page.locator("main")).toContainText("760 km");
});

test("drops the return fee for a round trip", async ({ page }) => {
  await page.goto("/");
  const oneWay = await price(page);
  await station(page, "Roma").click();
  await station(page, "Roma").click();
  await expect(page.locator("main")).toContainText("no return fee");
  expect(await price(page)).toBeLessThan(oneWay);
});

test("works from the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: /Return/ }).focus();
  await page.keyboard.press("Enter");
  await station(page, "Bari").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("complementary")).toContainText("Milano to Bari");
});
