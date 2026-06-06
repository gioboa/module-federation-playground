import { expect, test as base, type Page } from "@playwright/test";
import { origin } from "../federation.ts";

export { expect };

// Three.js logs this where WebGL is missing. The garage then shows a fallback.
const EXPECTED = /^THREE\.WebGLRenderer: .*WebGL context/;

/** Fails a test on any page error, unless it empties `problems` itself. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error" && !EXPECTED.test(message.text())) problems.push(message.text());
      });
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

type App = Parameters<typeof origin>[0];

export const total = (page: Page) => page.getByRole("status", { name: "Total price" });

export async function price(page: Page) {
  await expect(total(page)).toContainText("€");
  return Number((await total(page).innerText()).replace(/[^\d.]/g, ""));
}

export const station = (page: Page, name: string) =>
  page.locator("main").getByRole("button", { name: new RegExp(name) });

/** Cuts a remote off. Returns a function that brings it back. */
export async function outage(page: Page, app: App) {
  const pattern = `${origin(app)}/**`;
  await page.route(pattern, (route) => route.abort());
  return () => page.unroute(pattern);
}

/** Counts requests by the app that serves them. */
export function traffic(page: Page) {
  const seen = new Set<string>();
  page.on("request", (request) => seen.add(new URL(request.url()).origin));
  return (app: App) => seen.has(origin(app));
}

export async function book(page: Page) {
  await page.goto("/#dates");
  await page.getByRole("button", { name: "Take the ticket" }).click();
  await expect(page.getByRole("heading", { name: "Your ticket" })).toBeVisible();
}
