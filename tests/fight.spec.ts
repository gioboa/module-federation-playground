import { choose, expect, fight, name, open, test } from "./arena.ts";

test("a beaten giant leaves its weapon, which is still there after a reload", async ({ page }) => {
  await open(page, { assist: true });
  await choose(page, "Domino");
  await fight(page).click();
  await expect(page.getByRole("heading", { name: "Domino" })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Health of Domino" })).toBeVisible();

  await page.getByRole("button", { name: "Pick it up" }).click({ timeout: 60_000 });
  await expect(page.getByRole("button", { name: "In your hand" })).toBeVisible();
  await page.getByRole("button", { name: "Next giant" }).click();
  await expect(page.getByRole("radio", { name: "Double six" })).toBeChecked();

  await page.reload();
  await expect(page.getByRole("radio", { name: "Double six" })).toBeChecked();
  await expect(page.getByRole("button", { name: "Domino, beaten" })).toBeVisible();
});

test("standing still is a bad idea", async ({ page }) => {
  await open(page);
  await choose(page, "Domino");
  await page.keyboard.press("Tab");
  await fight(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("img", { name: "5 of 5 lives" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Out of spin" })).toBeVisible({ timeout: 70_000 });
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("img", { name: "5 of 5 lives" })).toBeVisible();
});

test("the last of the four giants makes room for the mirror", async ({ page }) => {
  await open(page, { assist: true, beaten: ["girandola", "carillon", "domino"], weapon: "carillon" });
  await choose(page, "Orologio");
  await expect(page.getByRole("radio", { name: "Echo" })).toBeChecked();
  await fight(page).click();
  await page.getByRole("button", { name: "Next giant" }).click({ timeout: 60_000 });
  await expect(page.getByRole("list").getByRole("button")).toHaveCount(5);

  await choose(page, "Specchio");
  await fight(page).click();
  await expect(page.getByRole("heading", { name: "Toppled!" })).toBeVisible({ timeout: 60_000 });
  await page.getByRole("button", { name: "Next giant" }).click();
  await expect(name(page)).toHaveText("Specchio");
  await expect(page.getByRole("radio")).toHaveCount(6);
});

test("the orchestra comes with the first touch and plays for the giant", async ({ page }) => {
  await page.addInitScript(() => {
    const started: string[] = [];
    Reflect.set(window, "notes", started);
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) {
      started.push(this.type);
      start.call(this, when);
    };
  });
  await open(page, { sound: true });
  const notes = () => page.evaluate(() => (Reflect.get(window, "notes") as string[]).length);
  expect(await notes()).toBe(0);
  await page.getByRole("button", { name: "Next giant" }).click();
  await expect.poll(notes).toBeGreaterThan(10);
});
