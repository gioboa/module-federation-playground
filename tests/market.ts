import { type Page, test as base } from "@playwright/test";

/** A visit to the street that fails on any uncaught error. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await use(page);
    if (errors.length) throw new AggregateError(errors, errors.map((error) => error.message).join("\n"));
  },
});

export { expect } from "@playwright/test";

export const stall = (page: Page, name: string) => page.getByRole("region", { name, exact: true });

/** Clicks a stop in the header, as somebody in a hurry would. */
export async function walkTo(page: Page, name: string) {
  await page.getByRole("navigation", { name: "Stalls" }).getByRole("button", { name }).click();
  return stall(page, name);
}

export const callFlorist = (page: Page) => page.getByRole("button", { name: "Call the florist" }).click();

export const openTill = async (page: Page) => {
  await page.getByRole("button", { name: /^Basket/ }).click();
  return page.getByRole("dialog", { name: "Till" });
};

/** Moves the sun. The clock would go on by itself, so it is stopped first. */
export async function setTime(page: Page, minute: number) {
  const pause = page.getByRole("button", { name: "Stop the clock" });
  if ((await pause.getAttribute("aria-pressed")) === "false") await pause.click();
  await page.getByRole("slider", { name: "Time of day" }).fill(String(minute));
}
