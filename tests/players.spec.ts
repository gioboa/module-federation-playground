import { MANIFESTS, origin } from "../addresses.ts";
import { bench, court, expect, open, pair, press, replace, score, test } from "./club.ts";

test("a substitute is loaded when they are sent on", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => {
    if (request.url().startsWith(origin("lampo"))) asked.push(new URL(request.url()).pathname);
  });
  await open(page);
  await replace(page, "Cannone");
  // The card comes from the manifest. There is no code yet.
  await expect(bench(page)).toContainText("Takes the ball early");
  expect(asked).toEqual(["/mf-manifest.json"]);
  await bench(page).getByRole("button", { name: "Send Lampo on" }).click();
  await expect(bench(page)).toBeHidden();
  await expect(pair(page, 1)).toContainText("Lampo");
  await expect(pair(page, 1)).not.toContainText("Cannone");
  expect(asked.length).toBeGreaterThan(1);
});

test("a click on a name on the court opens the bench", async ({ page }) => {
  await open(page);
  await page.waitForTimeout(5000);
  await press(page, "Pause");
  await page.locator(".vetro-name", { hasText: "Volpe" }).click();
  await expect(bench(page)).toContainText("Who plays for Volpe?");
  await page.keyboard.press("Escape");
  await expect(bench(page)).toBeHidden();
});

test("the bench gives the focus back", async ({ page }) => {
  await open(page);
  await replace(page, "Muro");
  await expect(bench(page).getByRole("heading", { level: 2 })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(score(page).getByRole("button", { name: "Replace Muro" })).toBeFocused();
});

test("somebody unknown joins by address", async ({ page }) => {
  await open(page);
  await replace(page, "Zurda");
  await bench(page).getByRole("textbox").fill(MANIFESTS.azzardo);
  await bench(page).getByRole("button", { name: "Invite" }).click();
  await expect(bench(page)).toContainText("built with webpack 5");
  await bench(page).getByRole("button", { name: "Send Azzardo on" }).click();
  await expect(pair(page, 1)).toContainText("Azzardo");
});
