import { origin } from "../federation.ts";
import { expect, test, traffic } from "./helpers.ts";

test("loads each remote when its view opens", async ({ page }) => {
  const loaded = traffic(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Where to?" })).toBeVisible();
  expect(loaded("map")).toBe(true);
  for (const app of ["garage", "booking", "key"] as const) expect(loaded(app)).toBe(false);

  await page.goto("/#key");
  await expect(page.getByRole("heading", { name: "No ticket yet" })).toBeVisible();
  expect(loaded("key")).toBe(true);
  expect(loaded("garage")).toBe(false);
});

test("fetches a remote on hover, before the click", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Where to?" })).toBeVisible();
  const request = page.waitForRequest((request) => request.url().startsWith(origin("booking")));
  await page.getByRole("link", { name: "Dates" }).hover();
  await request;
  await expect(page.getByRole("heading", { name: "Where to?" })).toBeVisible();
});

test("runs the garage in the shell's copy of Mithril", async ({ page }) => {
  // The heading only follows the store if both share one redraw queue.
  await page.goto("/#car");
  await page.getByRole("radio", { name: /Falco/ }).click();
  await expect(page.getByRole("heading", { name: "Falco" })).toBeVisible();
});

