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
