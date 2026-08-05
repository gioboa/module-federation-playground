import { origin } from "../addresses.ts";
import { callFlorist, expect, openTill, setTime, stall, test, walkTo } from "./market.ts";

test("Terra: pulling the clay makes a bigger and dearer vase", async ({ page }) => {
  await page.goto("/");
  const terra = stall(page, "Terra");
  const buy = terra.getByRole("button", { name: /Fire it/ });
  await expect(buy).toHaveText("Fire it €24.00");

  const box = (await terra.locator("canvas").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.35);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.35, { steps: 5 });
  await page.mouse.up();
  await expect(buy).not.toHaveText("Fire it €24.00");
  await expect(terra.getByRole("button", { name: "Amphora" })).toHaveAttribute("aria-pressed", "false");

  await buy.click();
  await expect((await openTill(page)).getByText("Vase of your own")).toBeVisible();
});

test("Terra: the sliders do the same without a mouse", async ({ page }) => {
  await page.goto("/");
  const terra = stall(page, "Terra");
  await terra.getByText("Shape it with sliders").click();
  await terra.getByRole("slider", { name: "Rim" }).fill("1.15");
  await terra.getByText("Cobalt").click();
  await expect(terra.getByRole("button", { name: /Fire it/ })).toHaveText("Fire it €32.00");
});

test("Terra: its styles stay in its shadow root", async ({ page }) => {
  await page.goto("/");
  await expect(stall(page, "Terra").getByRole("button", { name: /Fire it/ })).toHaveCSS("background-color", "rgb(184, 67, 31)");
  await expect(page.locator(`link[rel="stylesheet"][href^="${origin("terra")}"]`)).toHaveCount(1); // Playwright looks into shadow roots.
  expect(await page.evaluate((from) => document.querySelectorAll(`link[rel="stylesheet"][href^="${from}"]`).length, origin("terra"))).toBe(0);
});

test("Lume: a lantern that is bought hangs over the street", async ({ page }) => {
  await page.goto("/");
  const lume = stall(page, "Lume");
  await lume.getByText("Pumpkin").click();
  await lume.getByText("Coral").click();
  await lume.getByRole("button", { name: /Hang it up/ }).dblclick();
  await expect(page.getByRole("img", { name: "2 lanterns across the street" })).toBeVisible();

  const till = await openTill(page);
  await expect(till.getByText("Pumpkin lantern")).toBeVisible();
  await till.getByRole("button", { name: "One less" }).click();
  await expect(page.getByLabel("1 lantern across the street")).toBeAttached();
});

test("Lume: the cord switches the lantern off", async ({ page }) => {
  await page.goto("/");
  const lume = stall(page, "Lume");
  await lume.getByRole("button", { name: "Switch off" }).click();
  await expect(lume.getByRole("button", { name: "Switch on" })).toHaveAttribute("aria-pressed", "false");
});

test("Solco: a rewritten tune is pressed for you", async ({ page }) => {
  await page.goto("/");
  const solco = await walkTo(page, "Solco");
  await solco.getByRole("button", { name: "Dopopranzo" }).click();
  await expect(solco.getByRole("button", { name: /Take it/ })).toHaveText("Take it €22.00");
  await solco.getByRole("button", { name: "Drum, beat 3", exact: true }).click();
  await expect(solco.getByRole("button", { name: /Press it/ })).toHaveText("Press it €28.00");
  await solco.getByRole("button", { name: "Original tune" }).click();
  await expect(solco.getByRole("button", { name: /Take it/ })).toBeVisible();
});

test("Solco: the needle follows the beats", async ({ page }) => {
  await page.goto("/");
  const solco = await walkTo(page, "Solco");
  await solco.getByRole("button", { name: "Play the record" }).click();
  await expect(solco.locator(".grid button.now")).toHaveCount(6);
  await solco.getByRole("button", { name: "Stop the record" }).click();
  await expect(solco.locator(".grid button.now")).toHaveCount(0);
});

test("Frutta: weighs, and gets cheaper towards closing time", async ({ page }) => {
  await page.goto("/");
  await setTime(page, 10 * 60);
  const frutta = await walkTo(page, "Frutta");
  const pears = frutta.getByRole("button", { name: /Pears/ });
  for (let i = 0; i < 5; i++) await pears.click();
  await expect(frutta.getByRole("status").filter({ hasText: "kg" })).toHaveText("0.90 kg");
  await expect(frutta.getByRole("button", { name: /Bag it/ })).toHaveText("Bag it €2.88");

  await setTime(page, 14 * 60);
  await expect(frutta.getByText("50% off at 14:00")).toBeVisible();
  await expect(frutta.getByRole("button", { name: /Bag it/ })).toHaveText("Bag it €1.44");
});

test("Frutta: the scale takes three kilos", async ({ page }) => {
  await page.goto("/");
  const frutta = await walkTo(page, "Frutta");
  const aubergines = frutta.getByRole("button", { name: /Aubergines/ });
  for (let i = 0; i < 12; i++) await aubergines.click();
  await expect(frutta.getByRole("status").filter({ hasText: "kg" })).toHaveText("3.00 kg");
});

test("Fiori: a bouquet grows one stem at a time", async ({ page }) => {
  await page.goto("/");
  await callFlorist(page);
  const fiori = stall(page, "Fiori");
  await expect(fiori.getByRole("button", { name: /Wrap it/ })).toHaveText(/€9\.20/);
  await fiori.getByRole("button", { name: /Sunflower/ }).click();
  await expect(fiori.getByRole("button", { name: /Wrap it/ })).toHaveText(/€12\.40/);
  await fiori.getByRole("button", { name: /Wrap it/ }).click();
  await expect((await openTill(page)).getByText(/Sunflower × 1/)).toBeVisible();
});
