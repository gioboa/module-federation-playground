import { court, expect, line, open, pair, point, press, report, SHORT, test } from "./club.ts";

test("four players from four apps start to play", async ({ page }) => {
  await open(page);
  await expect(pair(page, 0)).toContainText("Muro");
  await expect(pair(page, 0)).toContainText("Volpe");
  await expect(pair(page, 1)).toContainText("Zurda");
  await expect(pair(page, 1)).toContainText("Cannone");
  await expect(line(page)).toHaveAttribute("aria-valuetext", /^(Saque|Derecha|Revés|Globo|Volea) by /, { timeout: 30_000 });
});

test("a point changes the score, and can be seen again", async ({ page }) => {
  await open(page, SHORT);
  await point(page);
  await expect(pair(page, 1)).toContainText("15");
  await press(page, "Replay last point");
  await expect(page.getByRole("button", { name: "Back to live" })).toBeVisible();
  await expect(pair(page, 1)).not.toContainText("15");
  await press(page, "Back to live");
  await expect(pair(page, 1)).toContainText("15");
});
