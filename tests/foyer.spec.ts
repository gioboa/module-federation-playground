import { MANIFESTS, origin } from "../addresses.ts";
import { colorAt, expect, film, films, open, running, stopAt, test } from "./cinema.ts";

test("the programme is complete before the films are loaded", async ({ page }) => {
  const loaded = new Set<string>();
  page.on("request", (request) => {
    if (/remoteEntry/.test(request.url())) loaded.add(new URL(request.url()).origin);
  });
  await open(page);
  await expect(films(page).getByRole("button")).toHaveText(["Meridiana", "Linea 9", "Alta marea", "Contrappunto"]);
  await expect(film(page)).toHaveText("Meridiana");
  expect(loaded).toContain(origin("meridiana"));
  expect(loaded).not.toContain(origin("linea9"));

  await films(page).getByRole("button", { name: "Linea 9" }).click();
  await expect(film(page)).toHaveText("Linea 9");
  await expect(page.getByText("Tommaso Greco")).toBeVisible();
  await expect(page.locator(".gate canvas")).toHaveCount(1);
  expect(loaded).toContain(origin("linea9"));
});

test("the page takes the colours of the film", async ({ page }) => {
  await open(page);
  const paper = () => page.evaluate(() => document.documentElement.style.getPropertyValue("--paper"));
  expect(await paper()).toBe("#fdf3dd");
  await films(page).getByRole("button", { name: "Alta marea" }).click();
  await expect.poll(paper).toBe("#e3efec");
});

test("the same moment is always the same picture", async ({ page }) => {
  await open(page);
  await stopAt(page, 3);
  expect(await colorAt(page, 0.5, 0.4)).toBe("#f4b13d");
  await stopAt(page, 20.5);
  expect(await colorAt(page, 0.02, 0.05)).toBe("#2a1a4a");
  await stopAt(page, 3);
  expect(await colorAt(page, 0.5, 0.4)).toBe("#f4b13d");
});

test("the film runs until somebody pauses it", async ({ page }) => {
  await open(page);
  const slider = page.getByRole("slider", { name: "Moment of the film" });
  const first = await slider.inputValue();
  await expect.poll(() => slider.inputValue()).not.toBe(first);
  await page.getByRole("button", { name: "Pause" }).click();
  const stopped = await slider.inputValue();
  await page.waitForTimeout(500);
  expect(await slider.inputValue()).toBe(stopped);
});

test("a reel that does not arrive can be asked for again", async ({ page }) => {
  const entry = `${origin("linea9")}/remoteEntry.js*`;
  await page.route(entry, (route) => route.abort());
  await open(page);
  await films(page).getByRole("button", { name: "Linea 9" }).click();
  await expect(page.getByRole("alert")).toContainText("The reel has not arrived.");
  await page.unroute(entry);
  await page.getByRole("button", { name: "Ask again" }).click();
  await running(page);
});

test("a film without a manifest is not on the programme", async ({ page }) => {
  await page.route(MANIFESTS.meridiana, (route) => route.abort());
  await open(page);
  await expect(films(page).getByRole("button")).toHaveText(["Linea 9", "Alta marea", "Contrappunto"]);
  await expect(film(page)).toHaveText("Linea 9");
});
