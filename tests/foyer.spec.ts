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

test("a private screening shows any film with an address", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Private screening" }).click();
  const dialog = page.getByRole("dialog", { name: "Private screening" });
  const ask = async (address: string) => {
    await dialog.getByLabel("Address of the manifest").fill(address);
    await dialog.getByRole("button", { name: "Show the film" }).click();
  };
  await ask("nonsense");
  await expect(dialog.getByRole("status")).toHaveText("Enter an address that starts with http or https");
  await ask("http://localhost:5999/mf-manifest.json");
  await expect(dialog.getByRole("status")).toHaveText("Nobody answers at that address");
  await ask(`${origin("foyer")}/programme.json`);
  await expect(dialog.getByRole("status")).toHaveText("There is no film at that address");

  await ask(MANIFESTS.polvere);
  await expect(film(page)).toHaveText("Polvere");
  await running(page);
  await stopAt(page, 16);
  expect(await colorAt(page, 0.01, 0.02)).toBe("#1b1712");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("the film waits on a good frame", async ({ page }) => {
    await open(page);
    await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
    await expect(page.getByRole("slider", { name: "Moment of the film" })).toHaveAttribute("aria-valuetext", "21 of 24 seconds");
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("nothing is wider than the screen", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await expect(page.getByRole("group", { name: "Tomorrow" })).toBeInViewport();
  });
});
