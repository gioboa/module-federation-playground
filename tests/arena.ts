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

/** Starts the game with some progress already made. */
export async function open(page: Page, progress: Record<string, unknown> = {}) {
  await page.addInitScript((saved) => {
    if (!localStorage.getItem("colossi")) localStorage.setItem("colossi", saved);
  }, JSON.stringify({ sound: false, ...progress }));
  await page.goto("/");
  await page.getByRole("button", { name: "Fight", exact: true }).waitFor();
}

export const name = (page: Page) => page.getByRole("heading", { level: 2 });
export const fight = (page: Page) => page.getByRole("button", { name: "Fight", exact: true });

/** Picks a giant from the dots under the arena, and waits until it has landed. */
export async function choose(page: Page, giant: string) {
  await page.getByRole("list").getByRole("button", { name: giant }).click();
  await page.getByRole("heading", { level: 2, name: giant }).waitFor();
  await fight(page).waitFor();
}

export async function summon(page: Page, address: string) {
  await page.getByLabel("Address of the manifest").fill(address);
  await page.getByRole("button", { name: "Summon it" }).click();
}
