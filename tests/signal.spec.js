import { test, expect } from "@playwright/test";
const primary = "http://localhost:5178/radio/";
const backup = "http://localhost:5179/relay.js";
const manifest = primary + "mf-manifest.json";
async function open(page) {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await page.locator("#signal").click();
}
test("runtime registration follows the manifest and reuses the custom element", async ({
  page,
}) => {
  const requests = [],
    errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (req) => {
    if (/:517[89]\//.test(req.url())) requests.push(req.url());
  });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  expect(requests).toEqual([]);
  const response = page.waitForResponse(manifest);
  await page.locator("#signal").click();
  const { metaData } = await (await response).json();
  await expect(page.getByText("Direct link", { exact: false })).toBeVisible();
  expect(metaData.publicPath).toBe(primary);
  expect(
    requests.filter((url) => url === primary + metaData.remoteEntry.name),
  ).toHaveLength(1);
  expect(requests.every((url) => url.startsWith(primary))).toBe(true);
  const first = [...requests];
  await page.locator("#compare").click();
  await page.locator("#signal").click();
  await expect(page.locator("orbit-clock h1")).toHaveText("01:19:37");
  expect(requests).toEqual(first);
  expect(errors).toEqual([]);
});
test("signal clock supports pause, seeking and arrival", async ({
  page,
  browserName,
}) => {
  await open(page);
  await page.getByRole("button", { name: "Send pulse" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByText("Paused", { exact: true })).toBeVisible();
  const slider = page.getByRole("slider");
  await slider.press("Home");
  await slider.press("ArrowRight");
  await expect(page.locator("orbit-clock h1")).toHaveText("01:19:37");
  await slider.evaluate((el) => {
    el.value = String(Number(el.max) * 0.6);
    el.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
  });
  await expect(page.locator("orbit-clock output")).toHaveText("00:47:46");
  await slider.blur();
  if (process.env.SCREENSHOTS && browserName === "chromium")
    await page.screenshot({ path: "docs/signal.png", animations: "disabled" });
  await page.getByLabel("Playback speed").selectOption({ label: "6000×" });
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByText("Received", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.locator("orbit-clock output")).toHaveText("00:00:00");
  await page.locator("#dock").getByText("Earth").click();
  await expect(page.locator("orbit-clock h1")).toHaveText("00:08:19");
});
for (const [target, pattern] of [
  ["manifest", manifest],
  ["entry", /5178\/radio\/signal(?:-[\w-]+)?\.js$/],
  ["exposure", /5178\/radio\/(?:assets\/Clock-[\w-]+\.js|Clock\.svelte)$/],
]) {
  test("switches to relay after losing the " + target, async ({ page }) => {
    let blocked = 0;
    await page.route(pattern, (route) => {
      blocked++;
      return route.abort();
    });
    await open(page);
    await expect(page.getByText(/Backup relay/)).toBeVisible({ timeout: 9000 });
    expect(blocked).toBeGreaterThan(0);
    await page.getByRole("button", { name: "Send pulse" }).click();
    await expect(page.getByText("Transmitting")).toBeVisible();
  });
}
test("losing both sources keeps Explorer usable", async ({ page }) => {
  await page.route(manifest, (r) => r.abort());
  await page.route(backup, (r) => r.abort());
  await open(page);
  await expect(page.locator("#receiver")).toContainText(
    "Both links unavailable",
  );
  await page.locator("#explore").click();
  await page.locator("#next").click();
  await expect(page.locator("h1")).toHaveText("Uranus");
});
test("a late successful response cannot replace the relay", async ({
  page,
}) => {
  let release;
  const gate = new Promise((resolve) => (release = resolve));
  await page.route(manifest, async (r) => {
    await gate;
    await r.continue();
  });
  await open(page);
  try {
    await expect(page.getByText(/Backup relay/)).toBeVisible({ timeout: 8500 });
  } finally {
    release();
  }
  await page.waitForLoadState("networkidle");
  await page.locator("#next").click();
  await expect(page.getByText(/Backup relay.*Uranus/)).toBeVisible();
});
