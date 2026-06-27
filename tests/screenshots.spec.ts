import { test as base, type Page } from "@playwright/test";
import { expect } from "./helpers.ts";

// Real time: these pictures should show the app as it runs.
const test = base;
test.describe.configure({ mode: "serial" });

const shoot = async (page: Page, name: string, wait = 2500) => {
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `docs/${name}.png` });
};

test("a whole ride", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: "City map" })).toBeVisible();
  await shoot(page, "plan");
  await page.getByRole("button", { name: "Porto Vecchio" }).click();
  await page.getByRole("radio", { name: /^Elettrico/ }).click();
  await expect(page.getByRole("radio", { name: /^Elettrico/ })).toContainText("€");
  await shoot(page, "choose", 5000);
  await page.getByRole("button", { name: /^Request/ }).click();
  await expect(page.locator("h1")).toHaveText(/^Arriving/, { timeout: 15_000 });
  await shoot(page, "arriving");
  await page.getByRole("button", { name: "I am in the car" }).click({ timeout: 40_000 });
  await shoot(page, "riding", 4000);
  await expect(page.locator("h1")).toHaveText("You have arrived", { timeout: 60_000 });
  await page.getByRole("radio", { name: "5 stars" }).click();
  await page.getByRole("radio", { name: "€2", exact: true }).click();
  await shoot(page, "receipt");
});

test("a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Porto Vecchio" }).click();
  await page.getByRole("radio", { name: /^Aperto/ }).click();
  await shoot(page, "phone", 4000);
});
