import { test, expect } from "@playwright/test";
async function screenshot(page, name) {
  if (!process.env.SCREENSHOTS) return;
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(
    () =>
      document.body.classList.contains("still") ||
      document.querySelector(".compare #scene > div, .explore #scene")?.style
        .opacity === "1",
  );
  await page.screenshot({
    path: "docs/" + name + ".png",
    animations: "disabled",
  });
}
test("loads both remotes and manipulates Saturn", async ({ page }) => {
  const requests = [];
  page.on("response", (res) => {
    if (res.ok()) requests.push(res.url());
  });
  await page.goto("/");
  await expect(page.getByRole("heading")).toHaveText("Saturn");
  expect(requests).toEqual(
    expect.arrayContaining([
      "http://localhost:5174/remoteEntry.js",
      "http://localhost:5175/mf-manifest.json",
    ]),
  );
  const planet = page.locator("#scene canvas");
  expect(
    await planet.evaluate(
      (el) => el.getContext("2d").getImageData(400, 400, 1, 1).data[0],
    ),
  ).toBeGreaterThan(100);
  await screenshot(page, "explorer");
  const initial = await planet.getAttribute("style");
  await page.mouse.move(900, 400);
  await page.mouse.down();
  await page.mouse.move(970, 400);
  await page.mouse.up();
  expect(await planet.getAttribute("style")).not.toBe(initial);
  await page.getByLabel("Zoom in").click();
  await expect(planet).toHaveAttribute("style", /1.2/);
  await page.getByLabel("Reset view").click();
  await expect(planet).toHaveAttribute("style", initial);
});
test("keyboard wraps and comparison changes independently", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Neptune", { exact: true }).click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("h1")).toHaveText("Mercury");
  await page.getByText("Compare", { exact: true }).click();
  await page.getByLabel("First planet").selectOption({ label: "Jupiter" });
  await page.getByLabel("Second planet").selectOption({ label: "Saturn" });
  await expect(page.locator("article")).toContainText("142,984");
  await screenshot(page, "compare");
  await page.getByText("Explorer", { exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Jupiter");
});
test("mobile dock", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(390);
  await screenshot(page, "mobile");
  await page.getByText("Earth", { exact: true }).click();
  await expect(page.locator("article")).toContainText("12,756");
});
