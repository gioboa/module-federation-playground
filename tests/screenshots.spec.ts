import { callFlorist, expect, openTill, setTime, stall, test, walkTo } from "./market.ts";

/** Pictures for the README. Run with pnpm screenshots. */
const shot = (name: string) => ({ path: `docs/${name}.png` });

test("a morning at the market", async ({ page }) => {
  await page.goto("/");
  const lume = stall(page, "Lume");
  const hang = lume.getByRole("button", { name: /Hang it up/ });
  for (const [form, paper] of [["Moon", "Saffron"], ["Drop", "Coral"], ["Pumpkin", "Mint"], ["Column", "Sky"], ["Moon", "Violet"], ["Drop", "Saffron"], ["Pumpkin", "Coral"]]) {
    await lume.getByText(form).click();
    await lume.getByText(paper).click();
    await hang.click();
  }
  await setTime(page, 9 * 60 + 40);
  await stall(page, "Terra").getByText("Sea green").click();
  await page.waitForTimeout(1200);
  await page.screenshot(shot("street"));
  await stall(page, "Terra").getByRole("button", { name: /Fire it/ }).click();

  const solco = await walkTo(page, "Solco");
  await page.waitForTimeout(1000); // Clicking stops a smooth scroll halfway.
  await solco.getByRole("button", { name: "Play the record" }).click();
  await page.waitForTimeout(1500);
  await page.screenshot(shot("solco"));
  await solco.getByRole("button", { name: "Stop the record" }).click();
  await solco.getByRole("button", { name: /Take it/ }).click();

  await setTime(page, 13 * 60 + 12);
  const frutta = await walkTo(page, "Frutta");
  await page.waitForTimeout(1000); // Clicking stops a smooth scroll halfway.
  for (let i = 0; i < 9; i++) await frutta.getByRole("button", { name: /Peaches/ }).click();
  await page.waitForTimeout(1200);
  await page.screenshot(shot("frutta"));
  await frutta.getByRole("button", { name: /Bag it/ }).click();

  await callFlorist(page);
  const fiori = stall(page, "Fiori");
  for (const flower of [/Sunflower/, /Poppy/, /Lavender/, /Cornflower/, /Daisy/]) await fiori.getByRole("button", { name: flower }).click();
  await page.waitForTimeout(1200);
  await page.screenshot(shot("fiori"));
  await fiori.getByRole("button", { name: /Wrap it/ }).click();

  const till = await openTill(page);
  await expect(till.getByText("Street discount, 15%")).toBeVisible();
  await page.waitForTimeout(600);
  await till.getByRole("button", { name: /^Pay/ }).click();
  await page.waitForTimeout(2000);
  await page.screenshot(shot("till"));
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  test("one stall at a time", async ({ page }) => {
    await page.goto("/");
    await walkTo(page, "Lume");
    await page.waitForTimeout(1500);
    await page.screenshot(shot("phone"));
  });
});
