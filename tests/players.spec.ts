import { MANIFESTS, origin } from "../addresses.ts";
import { bench, court, expect, open, pair, press, replace, score, test } from "./club.ts";

test("a substitute is loaded when they are sent on", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (request) => {
    if (request.url().startsWith(origin("lampo"))) asked.push(new URL(request.url()).pathname);
  });
  await open(page);
  await replace(page, "Cannone");
  // The card comes from the manifest. There is no code yet.
  await expect(bench(page)).toContainText("Takes the ball early");
  expect(asked).toEqual(["/mf-manifest.json"]);
  await bench(page).getByRole("button", { name: "Send Lampo on" }).click();
  await expect(bench(page)).toBeHidden();
  await expect(pair(page, 1)).toContainText("Lampo");
  await expect(pair(page, 1)).not.toContainText("Cannone");
  expect(asked.length).toBeGreaterThan(1);
});
