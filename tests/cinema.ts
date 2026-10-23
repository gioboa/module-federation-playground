import { type Page, test as base } from "@playwright/test";

/** A visit that fails on any uncaught error. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await use(page);
    if (errors.length) throw new AggregateError(errors, errors.map((error) => error.message).join("\n"));
  },
});

export { expect } from "@playwright/test";

export const film = (page: Page) => page.getByRole("heading", { level: 1 }).first();
export const films = (page: Page) => page.getByRole("navigation", { name: "Films" });
export const running = (page: Page) => page.locator('.picture[data-state="running"]').waitFor();
export const desk = (page: Page) => page.getByRole("region", { name: "Box office" });

export async function open(page: Page, title?: string) {
  await page.goto("/");
  if (title) await films(page).getByRole("button", { name: title }).click();
  await running(page);
}
