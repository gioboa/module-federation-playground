import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "serial" });

for (const [patch, file] of [
  ["Night shift", "night-shift"],
  ["Strange weather", "strange-weather"],
]) {
  test(`captures ${patch}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1180 });
    await page.goto("/");
    await page.getByRole("button", { name: patch }).click();
    await expect(page.locator('.unit[data-status="ready"]')).toHaveCount(patch === "Night shift" ? 7 : 6);
    await page.getByRole("button", { name: "Play" }).click();
    await page.waitForTimeout(5000);
    await page.screenshot({ path: `docs/${file}.png` });
  });
}

test("captures an outage", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.route("http://localhost:5204/**", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator('[data-unit="echo"]')).toHaveAttribute("data-status", "failed");
  await expect(page.locator('.unit[data-status="ready"]')).toHaveCount(6);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "docs/outage.png" });
});

test("captures the phone layout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator('.unit[data-status="ready"]')).toHaveCount(7);
  await page.getByRole("button", { name: "Play" }).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: "docs/phone.png" });
});
