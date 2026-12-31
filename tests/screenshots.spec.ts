import type { Page } from "@playwright/test";
import { bench, open, point, press, replace, report, test } from "./club.ts";

/** Pictures for the README. Run with pnpm screenshots. */
const shot = (page: Page, file: string) => page.screenshot({ path: `docs/${file}.png` });
/** Waits for a hit, and stops a moment after it. */
async function stopAfter(page: Page, name: RegExp, wait: number) {
  await page.waitForFunction(
    (source) => new RegExp(source).test(document.querySelector("input[type=range]")?.getAttribute("aria-valuetext") ?? ""),
    name.source, { timeout: 60_000 },
  );
  await page.waitForTimeout(wait);
  await press(page, "Pause");
  await page.waitForTimeout(500);
}

test("the court", async ({ page }) => {
  await open(page);
  await stopAfter(page, /^Remate/, 150);
  await shot(page, "court");
});

test("the drawing of a point", async ({ page }) => {
  await open(page);
  await point(page);
  await page.waitForTimeout(500);
  await press(page, "Pause");
  await page.waitForTimeout(5000);
  await shot(page, "drawing");
});

test("behind the glass, on terracotta", async ({ page }) => {
  await open(page);
  await press(page, "Terracotta turf");
  await press(page, "Glass");
  await stopAfter(page, /^Globo/, 100);
  await shot(page, "glass");
});

test("behind the ball, on green", async ({ page }) => {
  await open(page);
  await press(page, "Green turf");
  await press(page, "Ball");
  await stopAfter(page, /^Volea/, 250);
  await shot(page, "ball");
});

for (const [id, file] of [["seville", "seville"], ["boca", "buenos-aires"], ["rio", "rio"], ["moon", "moon"]] as const) {
  test(`the places: ${file}`, async ({ page }) => {
    await page.goto(`/?match=53&place=${id}`);
    await stopAfter(page, /^Volea/, 300);
    await page.waitForTimeout(1500);
    await shot(page, file);
  });
}

test("the bench", async ({ page }) => {
  await open(page);
  await stopAfter(page, /^Volea/, 100);
  await replace(page, "Lebrón");
  await bench(page).getByRole("textbox").fill("http://localhost:5716/mf-manifest.json");
  await bench(page).getByRole("button", { name: "Invite" }).click();
  await bench(page).getByRole("heading", { name: "Azzardo" }).waitFor();
  await bench(page).evaluate((sheet) => sheet.scrollTo(0, 0));
  await page.waitForTimeout(1200);
  await shot(page, "bench");
});

test("the report", async ({ page }) => {
  await open(page, 53);
  await page.waitForTimeout(52_000);
  await press(page, "Report");
  await report(page).getByRole("table").waitFor();
  await page.waitForTimeout(1200);
  await shot(page, "report");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  test("the court", async ({ page }) => {
    await open(page);
    await stopAfter(page, /^Globo/, 200);
    await shot(page, "phone");
  });
});
