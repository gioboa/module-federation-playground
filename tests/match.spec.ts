import { court, expect, line, open, pair, point, press, report, SHORT, test } from "./club.ts";

test("four players from four apps start to play", async ({ page }) => {
  await open(page);
  await expect(pair(page, 0)).toContainText("Muro");
  await expect(pair(page, 0)).toContainText("Volpe");
  await expect(pair(page, 1)).toContainText("Zurda");
  await expect(pair(page, 1)).toContainText("Cannone");
  await expect(line(page)).toHaveAttribute("aria-valuetext", /^(Saque|Derecha|Revés|Globo|Volea) by /, { timeout: 30_000 });
});
