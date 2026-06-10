import { expect, outage, price, test, total } from "./helpers.ts";

for (const { app, exit, sign, heading } of [
  { app: "map", exit: "route", sign: "Route", heading: "Where to?" },
  { app: "garage", exit: "car", sign: "Car", heading: "Lepre" },
  { app: "booking", exit: "dates", sign: "Dates", heading: "When?" },
  { app: "key", exit: "key", sign: "Key", heading: "No ticket yet" },
] as const) {
  test(`closes one exit while ${app} is down, then reopens it`, async ({ page, problems }) => {
    const restore = await outage(page, app);
    await page.goto(`/#${exit}`);
    const closed = page.getByRole("heading", { name: `${sign} is closed` });
    await expect(closed).toBeVisible();
    // The rest of the site still works.
    expect(await price(page)).toBeGreaterThan(0);
    // A retry during the outage must not break the next one.
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(closed).toBeVisible();
    await restore();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    problems.length = 0;
  });
}

