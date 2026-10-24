import { type Page, test as base } from "@playwright/test";

/** A visit that fails on any uncaught error. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const errors: Error[] = [];
    page.on("pageerror", (error) => errors.push(error));
    await use(page);
    if (errors.length) throw new AggregateError(errors, errors.map((error) => error.message).join("\n"));
  },
});

export { expect } from "@playwright/test";

export const film = (page: Page) => page.getByRole("heading", { level: 1 }).first();
export const films = (page: Page) => page.getByRole("navigation", { name: "Films" });
export const running = (page: Page) => page.locator('.picture[data-state="running"]').waitFor();
export const desk = (page: Page) => page.getByRole("region", { name: "Box office" });

export async function open(page: Page, title?: string) {
  await page.goto("/");
  if (title) await films(page).getByRole("button", { name: title }).click();
  await running(page);
}

/** Moves the film to a second, and stops it there. */
export async function stopAt(page: Page, second: number) {
  const pause = page.getByRole("button", { name: "Pause" });
  if (await pause.isVisible()) await pause.click();
  await page.getByRole("slider", { name: "Moment of the film" }).fill(String(second / 24));
}

/** The colour of the big picture at a place from 0 to 1, as #rrggbb. */
export const colorAt = (page: Page, x: number, y: number) =>
  page.evaluate(([x, y]) => {
    const picture = [...document.querySelectorAll<HTMLCanvasElement>(".gate canvas")].at(-1)!;
    const dot = Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
    const pen = dot.getContext("2d")!;
    pen.drawImage(picture, Math.floor(picture.width * x), Math.floor(picture.height * y), 1, 1, 0, 0, 1, 1);
    return `#${[...pen.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
  }, [x, y]);

/** Goes to the box office for tomorrow's first show. */
export async function enter(page: Page) {
  await page.getByRole("group", { name: "Tomorrow" }).getByRole("button").first().click();
  await desk(page).waitFor({ timeout: 40_000 });
}

export async function freeSeats(page: Page, row = "") {
  return desk(page).locator(`[data-seat^="${row}"]:not([aria-disabled="true"])`);
}
