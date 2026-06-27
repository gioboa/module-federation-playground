import { expect, headline, meet, outage, plan, test } from "./helpers.ts";

test("books from the list while the map is down", async ({ page, problems }) => {
  const restore = await outage(page, "map");
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("The map could not be loaded");
  await page.getByRole("button", { name: "Stadio" }).click();
  await headline(page, "Choose a ride");
  // A retry during the outage must not break the next one.
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await restore();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("img", { name: "City map" })).toBeVisible();
  problems.length = 0;
});

test("rides without the 3D car", async ({ page, problems }) => {
  await outage(page, "garage");
  await plan(page);
  await expect(page.getByRole("alert")).toContainText("The car could not be loaded");
  await meet(page);
  problems.length = 0;
});

test("reopens the panel after an outage", async ({ page, problems }) => {
  const restore = await outage(page, "panel");
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("The ride panel could not be loaded");
  await restore();
  await page.getByRole("button", { name: "Try again" }).click();
  await headline(page, "Where to?");
  problems.length = 0;
});

test("does not sell a ride without a price", async ({ page, problems }) => {
  await outage(page, "pricing");
  await plan(page);
  await expect(page.getByRole("alert")).toContainText("Prices are not available");
  await expect(page.getByRole("button", { name: /^Request/ })).toBeDisabled();
  problems.length = 0;
});

test("shows the receipt once it is back", async ({ page, problems }) => {
  const restore = await outage(page, "receipt");
  await plan(page);
  await meet(page);
  await page.getByRole("button", { name: "I am in the car" }).click();
  await headline(page, /min to go$/);
  await page.clock.fastForward(90_000);
  await expect(page.getByRole("alert")).toContainText("The receipt could not be loaded");
  await restore();
  await page.getByRole("button", { name: "Try again" }).click();
  await headline(page, "You have arrived");
  await expect(page.getByRole("row", { name: /^Total/ })).toBeVisible();
  problems.length = 0;
});
