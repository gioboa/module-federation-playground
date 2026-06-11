import { book, expect, outage, station, test } from "./helpers.ts";

test.describe.configure({ mode: "serial" });

test("route", async ({ page }) => {
  await page.goto("/");
  await station(page, "Torino").click();
  await station(page, "Napoli").click();
  await page.waitForTimeout(2500);
  await page.screenshot({ path: "docs/route.png" });
});

for (const [name, car, paint, hour] of [
  ["garage", "Lince", "Corallo", "10"],
  ["garage-night", "Falco", "Rosso", "21"],
]) {
  test(name, async ({ page }) => {
    await page.goto("/#dates");
    await page.getByRole("radio", { name: new RegExp(`^${hour}:00`) }).click();
    await page.getByRole("link", { name: "Car", exact: true }).click();
    await page.getByRole("radio", { name: new RegExp(car) }).click();
    await page.getByRole("radio", { name: paint }).click();
    await expect(page.locator("canvas[data-ready]")).toBeVisible();
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `docs/${name}.png` });
  });
}

test("dates", async ({ page }) => {
  await page.goto("/#dates");
  await page.getByRole("checkbox", { name: /Zero excess/ }).check();
  await page.waitForTimeout(600);
  await page.screenshot({ path: "docs/dates.png" });
});

test("key", async ({ page }) => {
  await book(page);
  await page.getByRole("button", { name: "Hold to unlock" }).focus();
  await page.keyboard.down("Space");
  await expect(page.locator("main").getByRole("status")).toHaveText(/^Unlocked/);
  await page.keyboard.up("Space");
  await page.waitForTimeout(400);
  await page.screenshot({ path: "docs/key.png" });
});

test("outage", async ({ page, problems }) => {
  await outage(page, "garage");
  await page.goto("/#car");
  await expect(page.getByRole("heading", { name: "Car is closed" })).toBeVisible();
  await page.screenshot({ path: "docs/outage.png" });
  problems.length = 0;
});

test("phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#car");
  await expect(page.locator("canvas[data-ready]")).toBeVisible();
  await page.waitForTimeout(2000);
  await page.screenshot({ path: "docs/phone.png" });
});
