import { MANIFESTS, origin } from "../addresses.ts";
import { choose, expect, fight, name, open, summon, test } from "./arena.ts";

test("the giants are announced before their code is loaded", async ({ page }) => {
  const visited = new Set<string>();
  page.on("request", (request) => {
    if (/remoteEntry/.test(request.url())) visited.add(new URL(request.url()).origin);
  });
  await open(page);
  await expect(name(page)).toHaveText("Girandola");
  await expect(page.getByRole("list").getByRole("button")).toHaveCount(4);
  expect(visited).toContain(origin("girandola"));
  expect(visited).not.toContain(origin("orologio"));
  expect(visited).not.toContain(origin("orchestra"));

  await page.getByRole("button", { name: "Previous giant" }).click();
  await expect(name(page)).toHaveText("Orologio");
  await expect(fight(page)).toBeEnabled();
  expect(visited).toContain(origin("orologio"));
});

test("the arrow keys change the giant and the colours of the page", async ({ page }) => {
  await open(page);
  const ink = () => page.evaluate(() => document.documentElement.style.getPropertyValue("--ink"));
  expect(await ink()).toBe("#5a1220");
  await page.keyboard.press("ArrowRight");
  await expect(name(page)).toHaveText("Carillon");
  expect(await ink()).toBe("#073b46");
});

test("no giant brings its own Three.js", async ({ page }) => {
  test.skip(Boolean(process.env.COLOSSI_DEV), "Dev servers send large unminified wrappers");
  const heavy: string[] = [];
  const giants = [origin("girandola"), origin("carillon"), origin("orologio")];
  page.on("response", async (response) => {
    if (!giants.includes(new URL(response.url()).origin) || !/\.js/.test(response.url())) return;
    const body = await response.body().catch(() => Buffer.alloc(0));
    if (body.length > 150_000) heavy.push(response.url());
  });
  await open(page);
  for (const giant of ["Carillon", "Domino", "Orologio"]) await choose(page, giant);
  expect(heavy).toEqual([]);
});

test("a giant whose code fails can be called again", async ({ page }) => {
  const entry = `${origin("orologio")}/remoteEntry.js*`;
  await page.route(entry, (route) => route.abort());
  await open(page);
  await page.getByRole("button", { name: "Previous giant" }).click();
  await expect(page.getByText("Did not turn up.")).toBeVisible();

  await page.unroute(entry);
  await page.getByRole("button", { name: "Call again" }).click();
  await expect(fight(page)).toBeEnabled();
});

test("without one of the manifests the others still play", async ({ page }) => {
  await page.route(MANIFESTS.girandola, (route) => route.abort());
  await open(page);
  await expect(name(page)).toHaveText("Carillon");
  await expect(page.getByRole("list").getByRole("button")).toHaveCount(3);
});

test("a giant can be summoned by its address, and stays after a reload", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Summon", exact: true }).click();
  const answer = page.getByRole("dialog").getByRole("status");
  await summon(page, "nonsense");
  await expect(answer).toHaveText("That is not an address");
  await summon(page, MANIFESTS.hud);
  await expect(answer).toHaveText("hud is not a giant");
  await summon(page, "http://localhost:5999/mf-manifest.json");
  await expect(answer).toHaveText("Nobody answers at that address");

  await summon(page, MANIFESTS.specchio);
  await expect(name(page)).toHaveText("Specchio");
  await page.reload();
  await expect(page.getByRole("list").getByRole("button")).toHaveCount(5);
});

test("without WebGL the page says so", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(page.getByText("This game needs WebGL 2, and this browser cannot start it.")).toBeVisible();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("everything fits", async ({ page }) => {
    await open(page, { beaten: ["girandola", "carillon", "domino", "orologio"] });
    for (const button of await page.getByRole("main").getByRole("button").all()) {
      const box = (await button.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
      expect(box.y + box.height).toBeLessThanOrEqual(844);
    }
  });
});
