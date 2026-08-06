import { expect, openTill, stall, test, walkTo } from "./market.ts";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("the page is as wide as a phone, and so is every stall", async ({ page }) => {
  await page.goto("/");
  for (const [name, action] of [["Terra", "Fire it"], ["Lume", "Hang it up"], ["Solco", "Take it"], ["Frutta", "Bag it"]]) {
    await walkTo(page, name);
    const counter = (await stall(page, name).locator(".counter").boundingBox())!;
    const button = stall(page, name).getByRole("button", { name: new RegExp(action) });
    await expect(button).toBeVisible();
    const box = (await button.boundingBox())!;
    expect(counter.width).toBeLessThanOrEqual(390);
    expect(box.y + box.height).toBeLessThanOrEqual(counter.y + counter.height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("the till covers the phone", async ({ page }) => {
  await page.goto("/");
  await stall(page, "Terra").getByRole("button", { name: /Fire it/ }).click();
  const till = await openTill(page);
  await expect(till.getByRole("button", { name: /^Pay/ })).toBeInViewport();
});
