import { origin } from "../addresses.ts";
import { court, expect, open, place, test } from "./club.ts";

const dev = Boolean(process.env.VETRO_DEV);

test("a place is loaded when somebody goes there", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => asked.push(request.url()));
  await open(page);
  await expect(place(page, "Bay")).toHaveAttribute("aria-pressed", "true");
  const seville = () => asked.some((url) => /seville/.test(url));
  // In dev the arena scans everything first.
  if (!dev) expect(seville()).toBe(false);
  await place(page, "Seville").click();
  await expect(place(page, "Seville")).toHaveAttribute("aria-pressed", "true");
  await expect(place(page, "Bay")).toHaveAttribute("aria-pressed", "false");
  expect(seville()).toBe(true);
  // It brings the turf that suits it.
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(185, 73, 43)");
});

for (const [id, name] of [["seville", "Seville"], ["boca", "Buenos Aires"], ["rio", "Rio"], ["moon", "Moon"]] as const) {
  test(`the match can start in ${name}`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    await page.goto(`/?match=53&place=${id}`);
    await expect(place(page, name)).toHaveAttribute("aria-pressed", "true");
    await expect(court(page)).toBeVisible();
    await page.waitForTimeout(2500);
    expect(problems).toEqual([]);
  });
}

test("the last choice counts", async ({ page }) => {
  await open(page);
  for (const name of ["Rio", "Seville", "Moon"]) await place(page, name).click();
  await expect(place(page, "Moon")).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(1500);
  await expect(place(page, "Moon")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("group", { name: "Place" }).locator('[aria-pressed="true"]')).toHaveCount(1);
});

test("a place that does not load leaves everything as it was", async ({ page }) => {
  test.skip(dev, "In dev the arena serves the places by itself");
  await page.route(`${origin("venues")}/assets/rio*`, (route) => route.abort());
  await open(page);
  await expect(place(page, "Bay")).toHaveAttribute("aria-pressed", "true");
  await place(page, "Rio").click();
  await expect(page.getByRole("alert")).toContainText("Rio did not load.");
  await expect(place(page, "Bay")).toHaveAttribute("aria-pressed", "true");
  await page.unroute(`${origin("venues")}/assets/rio*`);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(place(page, "Rio")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("alert")).toBeHidden();
});
