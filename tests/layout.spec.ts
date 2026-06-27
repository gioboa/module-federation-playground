import { arrive, expect, meet, plan, test } from "./helpers.ts";

test("fits a phone through the whole ride", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const fits = async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  };
  await page.goto("/");
  await fits();
  await plan(page);
  await fits();
  await meet(page);
  await fits();
  await arrive(page);
  await fits();
});
