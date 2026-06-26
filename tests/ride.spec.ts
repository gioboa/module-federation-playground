import { arrive, expect, headline, kind, meet, plan, price, test } from "./helpers.ts";

test("takes a ride from request to receipt", async ({ page }) => {
  await plan(page);
  await kind(page, "Elettrico").click();
  const fare = await price(page, "Elettrico");
  await meet(page);
  await expect(page.locator("main")).toContainText(/Your PIN\s*\d{4}/);
  await arrive(page);
  await expect(page.locator("main")).toContainText("Stazione Centrale to Aeroporto");
  await expect(page.getByRole("row", { name: /^Total/ })).toContainText(fare.toFixed(2));

  await page.getByRole("radio", { name: "4 stars" }).click();
  await expect(page.getByRole("radio", { name: "4 stars" })).toBeChecked();
  await page.getByRole("radio", { name: "€2", exact: true }).click();
  await expect(page.getByRole("row", { name: /^Total/ })).toContainText((fare + 2).toFixed(2));

  // The next ride starts where this one ended.
  await page.getByRole("button", { name: "New ride" }).click();
  await headline(page, "Where to?");
  await expect(page.getByLabel("From")).toHaveValue("Aeroporto");
});

test("waits until the passenger is on board", async ({ page }) => {
  await plan(page);
  await meet(page);
  await page.clock.fastForward(600_000);
  await headline(page, "Your driver is here");
});

test("cancels a ride before it starts", async ({ page }) => {
  await plan(page);
  await meet(page);
  await page.getByRole("button", { name: "Cancel ride" }).click();
  await headline(page, "Choose a ride");
});

test("picks the ride up again after a reload", async ({ page }) => {
  await plan(page);
  await meet(page);
  const pin = await page.locator(".panel-pin strong").innerText();
  await page.reload();
  await headline(page, "Your driver is here");
  await expect(page.locator(".panel-pin strong")).toHaveText(pin);
});

test("ignores a saved ride that was tampered with", async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem("passaggio:ride", '{"pickup":"<img>","dropoff":1e9,"kind":"__proto__","trip":{"pin":"<b>"}}'),
  );
  await page.goto("/");
  await headline(page, "Where to?");
  await expect(page.getByLabel("From")).toHaveValue("Stazione Centrale");
});
