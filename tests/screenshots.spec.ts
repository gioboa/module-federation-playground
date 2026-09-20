import { type Page } from "@playwright/test";
import { choose, fight, open, test } from "./arena.ts";

/** Pictures for the README. Run with pnpm screenshots. */
const shot = (page: Page, file: string) => page.screenshot({ path: `docs/${file}.png` });
const all = ["girandola", "carillon", "domino", "orologio"];

for (const giant of ["Girandola", "Domino"]) {
  test(`${giant} on show`, async ({ page }) => {
    await open(page, { beaten: giant === "Domino" ? all : [] });
    await choose(page, giant);
    await page.waitForTimeout(3500);
    await shot(page, giant.toLowerCase());
  });
}

test("the name of a giant falls from the sky", async ({ page }) => {
  await open(page);
  await choose(page, "Orologio");
  await page.waitForTimeout(1500);
  await fight(page).click();
  await page.locator(".intro").waitFor();
  await page.waitForTimeout(650);
  await shot(page, "intro");
});

test("a fight against the music box", async ({ page }) => {
  await open(page, { beaten: all, weapon: "carillon" });
  await choose(page, "Carillon");
  await fight(page).click();
  await page.getByRole("progressbar").waitFor();
  await page.waitForTimeout(9000);
  await shot(page, "fight");
});

test("a giant in pieces", async ({ page }) => {
  await open(page, { assist: true, beaten: ["girandola"] });
  await fight(page).click();
  await page.getByRole("heading", { name: "Toppled!" }).waitFor({ timeout: 60_000 });
  await page.waitForTimeout(1500);
  await shot(page, "toppled");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("the mirror on show", async ({ page }) => {
    await open(page, { beaten: all, summoned: ["http://localhost:5505/mf-manifest.json"], weapon: "orologio" });
    await choose(page, "Specchio");
    await page.waitForTimeout(3000);
    await shot(page, "phone");
  });
});
