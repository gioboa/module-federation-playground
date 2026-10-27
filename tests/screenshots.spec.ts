import { type Page } from "@playwright/test";
import { desk, enter, freeSeats, open, stopAt, test } from "./cinema.ts";

/** Pictures for the README. Run with pnpm screenshots. */
const shot = (page: Page, file: string) => page.screenshot({ path: `docs/${file}.png` });

const FOYER = [["Meridiana", 20.8], ["Linea 9", 21], ["Alta marea", 9.9], ["Contrappunto", 16]] as const;
for (const [title, second] of FOYER) {
  test(`${title} in the foyer`, async ({ page }) => {
    await open(page, title);
    await page.waitForTimeout(2500);
    await stopAt(page, second);
    await page.waitForTimeout(400);
    await shot(page, title.toLowerCase().replace(" ", "-"));
  });
}

test("the auditorium, a seat and a ticket", async ({ page }) => {
  await open(page, "Alta marea");
  await stopAt(page, 8.2);
  await enter(page);
  await page.waitForTimeout(1200);
  await shot(page, "room");
  await (await freeSeats(page, "E")).nth(3).click();
  await page.waitForTimeout(5000);
  await shot(page, "seat");
  await desk(page).getByRole("button", { name: /^Buy/ }).click();
  await page.waitForTimeout(3500);
  await shot(page, "ticket");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  test("the box office", async ({ page }) => {
    await open(page, "Contrappunto");
    await stopAt(page, 14);
    await enter(page);
    await page.waitForTimeout(1500);
    await shot(page, "phone");
  });
});
