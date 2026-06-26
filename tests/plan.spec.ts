import { expect, headline, kind, plan, price, test } from "./helpers.ts";

test("finds a place from the keyboard, without accents", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("To", { exact: true }).fill("universita");
  await expect(page.getByRole("list", { name: "Places" }).getByRole("listitem")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await headline(page, "Choose a ride");
  await expect(page.getByLabel("To", { exact: true })).toHaveValue("Università");
  await expect(kind(page, "Piccolo")).toBeFocused();
});

test("sets the destination by tapping the map", async ({ page }) => {
  await page.goto("/");
  await headline(page, "Where to?");
  const map = page.getByRole("img", { name: "City map" });
  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.7, box.y + box.height * 0.6);
  await headline(page, "Choose a ride");
  await expect(page.getByLabel("To", { exact: true })).toHaveValue(/^Near /);
});

test("changes the pickup and keeps the destination", async ({ page }) => {
  await plan(page);
  const before = await price(page);
  await page.getByLabel("From").click();
  await page.getByRole("button", { name: "Ospedale" }).click();
  await expect(page.getByLabel("To", { exact: true })).toHaveValue("Aeroporto");
  expect(await price(page)).toBeLessThan(before);
});

test("offers four kinds of ride at different prices", async ({ page }) => {
  await plan(page);
  const prices = [];
  for (const name of ["Piccolo", "Elettrico", "Grande", "Aperto"]) prices.push(await price(page, name));
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
});

test("charges more in the evening rush", async ({ page }) => {
  await plan(page);
  const noon = await price(page);
  await page.clock.fastForward("06:00:00");
  await expect.poll(() => price(page)).toBeGreaterThan(noon * 1.2);
});
