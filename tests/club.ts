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

/** The first point of match 53 is short, and ends with a smash out of the court by the pair in black. */
export const SMASH = 53;
export const SHORT = SMASH;

export const score = (page: Page) => page.getByRole("table", { name: "Score" });
export const pair = (page: Page, team: 0 | 1) => score(page).locator("tbody tr").nth(team);
export const court = (page: Page) => page.getByRole("img", { name: "A padel match, seen in 3D" });
export const bench = (page: Page) => page.getByRole("complementary", { name: /^Who plays for/ });
export const report = (page: Page) => page.getByRole("complementary", { name: "Match report" });
export const line = (page: Page) => page.getByRole("slider", { name: "Moment of the rally" });
export const place = (page: Page, name: string) => page.getByRole("group", { name: "Place" }).getByRole("button", { name });
export const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();

export async function open(page: Page, match: number = SMASH) {
  await page.goto(`/?match=${match}`);
  await court(page).waitFor();
  await line(page).waitFor();
}

/** Opens the list of substitutes for somebody. */
export async function replace(page: Page, name: string) {
  await score(page).getByRole("button", { name: `Replace ${name}` }).click();
  await bench(page).waitFor();
}

/** Waits until the first point is over. */
export const point = (page: Page) => page.getByRole("button", { name: "Replay last point" }).and(page.locator(":enabled")).waitFor({ timeout: 60_000 });
