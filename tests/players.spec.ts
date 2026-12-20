import { MANIFESTS, origin } from "../addresses.ts";
import { bench, court, expect, open, pair, press, replace, score, test } from "./club.ts";

test("a substitute is loaded when they are sent on", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => {
    if (request.url().startsWith(origin("lampo"))) asked.push(new URL(request.url()).pathname);
  });
  await open(page);
  await replace(page, "Lebrón");
  // The card comes from the manifest. There is no code yet.
  await expect(bench(page)).toContainText("Takes the ball early");
  expect(asked).toEqual(["/mf-manifest.json"]);
  await bench(page).getByRole("button", { name: "Send Lampo on" }).click();
  await expect(bench(page)).toBeHidden();
  await expect(pair(page, 1)).toContainText("Lampo");
  await expect(pair(page, 1)).not.toContainText("Lebrón");
  expect(asked.length).toBeGreaterThan(1);
});

test("a click on a name on the court opens the bench", async ({ page }) => {
  await open(page);
  await page.waitForTimeout(5000);
  await press(page, "Pause");
  await page.locator(".vetro-name", { hasText: "Tapia" }).click();
  await expect(bench(page)).toContainText("Who plays for Tapia?");
  await page.keyboard.press("Escape");
  await expect(bench(page)).toBeHidden();
});

test("the bench tells who plays with what", async ({ page }) => {
  await open(page);
  await replace(page, "Lebrón");
  await expect(bench(page).getByRole("listitem").filter({ hasText: "Tapia" })).toContainText("Plays with adidas");
  await expect(bench(page).getByRole("listitem").filter({ hasText: "Lebrón" })).toContainText("Plays with Babolat");
});

test("the bench gives the focus back", async ({ page }) => {
  await open(page);
  await replace(page, "Galán");
  await expect(bench(page).getByRole("heading", { level: 2 })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(score(page).getByRole("button", { name: "Replace Galán" })).toBeFocused();
});

test("somebody unknown joins by address", async ({ page }) => {
  await open(page);
  await replace(page, "Paquito");
  await bench(page).getByRole("textbox").fill(MANIFESTS.azzardo);
  await bench(page).getByRole("button", { name: "Invite" }).click();
  await expect(bench(page)).toContainText("built with webpack 5");
  await bench(page).getByRole("button", { name: "Send Azzardo on" }).click();
  await expect(pair(page, 1)).toContainText("Azzardo");
});

test("an address without a player is refused", async ({ page }) => {
  await open(page);
  await replace(page, "Paquito");
  const invite = async (address: string) => {
    await bench(page).getByRole("textbox").fill(address);
    await bench(page).getByRole("button", { name: "Invite" }).click();
  };
  await page.route("https://shop.example/**", (route) => route.fulfill({ json: { name: "shop" }, headers: { "access-control-allow-origin": "*" } }));
  await page.route("https://nobody.example/**", (route) => route.abort());
  await invite("https://shop.example/mf-manifest.json");
  await expect(bench(page).getByRole("alert")).toHaveText("There is no player at that address");
  await invite("https://nobody.example/mf-manifest.json");
  await expect(bench(page).getByRole("alert")).toHaveText("Nobody answers at that address");
});

test("without one of the apps, the next in the list plays", async ({ page }) => {
  await page.route(MANIFESTS.lebron, (route) => route.abort());
  await open(page);
  await expect(pair(page, 1)).toContainText("Lampo");
});

test("a player whose code is lost is replaced by the sparring partner", async ({ page }) => {
  await page.route(`${origin("lebron")}/*.js`, (route) => route.abort());
  await open(page);
  await expect(pair(page, 1)).toContainText("Sparring");
});

test("the court can be asked for again", async ({ page }) => {
  test.skip(Boolean(process.env.VETRO_DEV), "In dev the arena serves the court by itself, without a manifest");
  let down = true;
  await page.route(/mf-manifest\.json$/, (route) => (down && /5701|stage/.test(route.request().url()) ? route.abort() : route.continue()));
  await page.goto("/?match=6");
  await expect(page.getByRole("alert")).toContainText("The court did not load.");
  down = false;
  await press(page, "Try again");
  await expect(court(page)).toBeVisible();
});
