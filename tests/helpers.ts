import { expect, test as base, type Page } from "@playwright/test";
import { origin } from "../federation.ts";

export { expect };

// Three.js logs this where WebGL is missing. The garage then shows a fallback.
// Firefox reports fonts that were still loading when a test left the page.
const EXPECTED = /^THREE\.WebGLRenderer: .*WebGL context|downloadable font: download failed/;

/** A Wednesday at noon, outside the busy hours. */
export const NOON = new Date(2027, 0, 13, 12);

/**
 * Controls the clock, so rides can be skipped through. Also fails a test on any
 * page error, unless it empties `problems` itself.
 */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error" && !EXPECTED.test(message.text())) problems.push(message.text());
      });
      await page.clock.install({ time: NOON });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

type App = Parameters<typeof origin>[0];

export const headline = (page: Page, text: string | RegExp) =>
  expect(page.locator("h1")).toHaveText(text);

/** Plans a ride from the station to a place. */
export async function plan(page: Page, place = "Aeroporto") {
  await page.goto("/");
  await page.getByRole("button", { name: place }).click();
  await headline(page, "Choose a ride");
}

export const kind = (page: Page, name: string) => page.getByRole("radio", { name: new RegExp(`^${name}`) });

export async function price(page: Page, name = "Piccolo") {
  await expect(kind(page, name)).toContainText("€");
  return Number(/€([\d.]+)/.exec(await kind(page, name).innerText())![1]);
}

/** Requests a ride and lets time pass until the driver is there. */
export async function meet(page: Page) {
  await page.getByRole("button", { name: /^Request/ }).click();
  await headline(page, "Finding your driver");
  await page.clock.fastForward(3100);
  await headline(page, /^Arriving in \d+ min$/);
  await page.clock.fastForward(30_000);
  await headline(page, "Your driver is here");
}

export async function arrive(page: Page) {
  await page.getByRole("button", { name: "I am in the car" }).click();
  await headline(page, /min to go$/);
  await page.clock.fastForward(90_000);
  await headline(page, "You have arrived");
}

/** Cuts a remote off. Returns a function that brings it back. */
export async function outage(page: Page, app: App) {
  const pattern = `${origin(app)}/**`;
  await page.route(pattern, (route) => route.abort());
  return () => page.unroute(pattern);
}

/** Tells which apps have been requested so far. */
export function traffic(page: Page) {
  const seen = new Set<string>();
  page.on("request", (request) => seen.add(new URL(request.url()).origin));
  return (app: App) => seen.has(origin(app));
}
