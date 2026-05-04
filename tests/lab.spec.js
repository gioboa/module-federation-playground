import { test, expect } from "@playwright/test";
const flight = "http://localhost:5177/flight/mf-manifest.json";
const controls = "http://localhost:5176/remoteEntry.js";
const lab = (page) => page.locator("#lab");
const launch = (page) => page.getByRole("button", { name: /Launch probe/ });
test("frameworks load on demand and remount without another download", async ({
  page,
  browserName,
}, info) => {
  const urls = [],
    errors = [];
  page.on("request", (r) => {
    if (["5176", "5177"].includes(new URL(r.url()).port)) urls.push(r.url());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await page.waitForLoadState("networkidle");
  expect(urls).toEqual([]);
  await lab(page).click();
  await expect(launch(page)).toHaveCSS(
    "background-color",
    "rgb(255, 182, 108)",
  );
  await expect(
    page.getByRole("img", { name: "Predicted trajectory" }),
  ).toBeVisible();
  await expect(page.locator(".plot")).toHaveCSS("border-radius", "22px");
  await page.waitForLoadState("networkidle");
  if (process.env.SCREENSHOTS && browserName === "chromium")
    await page.screenshot({ path: "docs/lab.png" });
  await info.attach("lab-network.json", {
    body: JSON.stringify(urls, null, 2),
    contentType: "application/json",
  });
  for (const href of [flight, controls, new URL("remoteEntry.js", flight).href])
    expect(urls.filter((url) => url === href)).toHaveLength(1);
  expect(
    urls.filter(
      (url) => url.includes(":5177/") && !url.includes(":5177/flight/"),
    ),
  ).toEqual([]);
  const first = [...urls];
  await page.locator("#explore").click();
  await expect(launch(page)).toHaveCount(0);
  await lab(page).click();
  await expect(launch(page)).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(urls).toEqual(first);
  expect(errors).toEqual([]);
});
test("React sliders and planet selection update Vue in real time", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await lab(page).click();
  await expect(page.getByText("400.0 m", { exact: true })).toBeVisible();
  await page.getByRole("slider", { name: "Velocity" }).press("ArrowRight");
  await expect(page.getByText("413.4 m", { exact: true })).toBeVisible();
  const landingX = () =>
    page
      .locator(".plot circle")
      .first()
      .evaluate((el) => el.cx.baseVal.value);
  const saturn = await landingX();
  await page.locator("#dock").getByText("Earth").click();
  await expect(page.getByText("379.7 m", { exact: true })).toBeVisible();
  expect(await landingX()).toBeLessThan(saturn);
  await launch(page).click();
  await expect(page.getByText("In flight", { exact: true })).toBeVisible();
  await expect(page.getByText("Landed", { exact: true })).toBeVisible();
});
test("a late manifest cannot mount into Explorer", async ({ page }) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await page.route(flight, async (route) => {
    await gate;
    await route.continue();
  });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  const pending = page.waitForRequest(flight);
  await lab(page).click();
  await pending;
  await page.locator("#explore").click();
  release();
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#launch")).toBeEmpty();
  await lab(page).click();
  await expect(launch(page)).toBeVisible();
});
test("optional remote failure leaves Explorer usable", async ({ page }) => {
  await page.route(controls, (route) => route.abort());
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await lab(page).click();
  await expect(page.locator("#launch")).toContainText("Lab unavailable");
  await page.locator("#explore").click();
  await page.locator("#next").click();
  await expect(page.locator("h1")).toHaveText("Uranus");
});
test("mobile lab fits between navigation and dock", async ({
  page,
  browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await lab(page).click();
  await expect(launch(page)).toBeVisible();
  await expect(page.locator(".note")).toBeInViewport({ ratio: 1 });
  const bottom = await page.locator(".plot").boundingBox();
  const dock = await page.locator("footer").boundingBox();
  expect(bottom.y + bottom.height).toBeLessThanOrEqual(dock.y);
  if (process.env.SCREENSHOTS && browserName === "chromium")
    await page.screenshot({ path: "docs/lab-mobile.png" });
});
