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

test("the line of the rally moves the match", async ({ page }) => {
  await open(page);
  await expect(line(page)).toHaveAttribute("aria-valuetext", /^(Volea|Globo|Bandeja) by/, { timeout: 40_000 });
  const box = (await line(page).boundingBox())!;
  await page.mouse.click(box.x + 40, box.y + box.height / 2);
  await expect(line(page)).toHaveAttribute("aria-valuetext", "Saque by Muro");
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  // Paused, so it stays there.
  await page.waitForTimeout(700);
  await expect(line(page)).toHaveAttribute("aria-valuetext", "Saque by Muro");
  await press(page, "Back to live");
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(line(page)).not.toHaveAttribute("aria-valuetext", "Saque by Muro");
});

test("the report counts the winner and plays it again", async ({ page }) => {
  await open(page, SHORT);
  await point(page);
  await press(page, "Report");
  await expect(report(page).getByRole("row", { name: /Muro/ })).toBeVisible();
  await expect(report(page).getByRole("img", { name: /balls on the other side/ })).toBeVisible();
  await report(page).getByRole("combobox", { name: "Balls of" }).selectOption({ label: "Zurda" });
  await report(page).getByRole("button", { name: /^Watch the Volea by/ }).click();
  await expect(report(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "Back to live" })).toBeVisible();
});
