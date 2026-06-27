import { arrive, expect, headline, kind, meet, plan, price, test, traffic } from "./helpers.ts";

test("loads each remote when the ride needs it", async ({ page }) => {
  const loaded = traffic(page);
  await page.goto("/");
  await headline(page, "Where to?");
  await expect(page.getByRole("img", { name: "City map" })).toBeVisible();
  expect(loaded("garage")).toBe(false);
  expect(loaded("receipt")).toBe(false);

  await page.getByRole("button", { name: "Stadio" }).click();
  await expect.poll(() => loaded("garage")).toBe(true);
  await meet(page);
  expect(loaded("receipt")).toBe(false);
  await arrive(page);
  await expect.poll(() => loaded("receipt")).toBe(true);
});

test("shows the chosen car in the shell's copy of Mithril", async ({ page }) => {
  await plan(page);
  await kind(page, "Aperto").click();
  await expect(
    page.getByRole("img", { name: "3D view of Aperto" }).or(page.getByText("needs WebGL 2")),
  ).toBeVisible();
});

test("swaps the pricing release and back", async ({ page }) => {
  await plan(page);
  const stable = await price(page, "Elettrico");
  const loaded = traffic(page);
  await page.getByRole("checkbox", { name: /next prices/ }).click();
  await expect.poll(() => price(page, "Elettrico")).toBeCloseTo(stable * 0.8, 1);
  expect(loaded("canary")).toBe(true);
  expect(loaded("pricing")).toBe(false);
  await page.getByRole("checkbox", { name: /next prices/ }).click();
  await expect.poll(() => price(page, "Elettrico")).toBe(stable);
});
