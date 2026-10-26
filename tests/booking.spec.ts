import { origin } from "../addresses.ts";
import { desk, enter, expect, film, freeSeats, open, test } from "./cinema.ts";

const dev = Boolean(process.env.CINEMA_DEV);

test("from the showtime to the ticket", async ({ page }) => {
  await open(page);
  await enter(page);
  await expect(desk(page).getByRole("heading", { name: "Meridiana" })).toBeVisible();
  await expect(desk(page).getByRole("button", { name: "Buy" })).toBeDisabled();

  const seats = await freeSeats(page, "F");
  await seats.first().click();
  await expect(seats.first()).toHaveAttribute("aria-pressed", "true");
  await expect(desk(page).getByRole("status")).toContainText(/m from the screen, which fills \d+° of your view/);
  await seats.last().click();
  await desk(page).getByRole("button", { name: "Buy 2 seats, €19.00" }).click();

  const ticket = page.getByRole("article", { name: "Ticket for Meridiana" });
  await expect(ticket).toContainText(/F\d+, F\d+/);
  await expect(ticket.getByRole("img")).toHaveAttribute("src", /^data:image\/jpeg/);
  await page.getByRole("button", { name: "Back to the foyer" }).click();
  await expect(film(page)).toHaveText("Meridiana");

  await page.reload();
  await page.getByRole("button", { name: "Tickets (1)" }).click();
  await expect(page.getByRole("dialog", { name: "Your tickets" }).getByRole("article")).toContainText("€19.00");
});

test("the auditorium is loaded when somebody comes near the showtimes", async ({ page }) => {
  const heavy: string[] = [];
  page.on("request", (request) => {
    if (dev ? /room.*(three|seats)/.test(request.url()) : request.url().startsWith(origin("room")) && /assets/.test(request.url())) heavy.push(request.url());
  });
  await open(page);
  await page.waitForTimeout(1000);
  expect(heavy).toEqual([]);
  await page.getByRole("region", { name: "Showtimes" }).hover();
  await expect.poll(() => heavy.length).toBeGreaterThan(0);
});

test("seats of other people cannot be taken, and Escape goes back step by step", async ({ page }) => {
  await open(page, "Contrappunto");
  await enter(page);
  const taken = desk(page).locator('[data-seat][aria-disabled="true"]').first();
  await taken.click({ force: true }); // Playwright does not click what is disabled.
  await expect(taken).toHaveAttribute("aria-pressed", "false");
  await expect(desk(page).getByRole("status")).toContainText("Somebody was faster.");

  await (await freeSeats(page, "D")).first().click();
  await expect(desk(page).getByRole("button", { name: "See the whole room" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(desk(page).getByRole("button", { name: "Sit down again" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(desk(page)).toHaveCount(0);
  await expect(film(page)).toHaveText("Contrappunto");
});

test("the arrow keys walk through the seats", async ({ page }) => {
  await open(page);
  await enter(page);
  await desk(page).locator('[data-seat="E7"]').focus();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowRight");
  await expect(desk(page).locator('[data-seat="D8"]')).toBeFocused();
});

test("without the auditorium the foyer still works", async ({ page }) => {
  test.skip(dev, "In dev the auditorium is part of the same server");
  const room = `${origin("room")}/**`;
  await page.route(room, (route) => route.abort());
  await open(page);
  await page.getByRole("group", { name: "Tomorrow" }).getByRole("button").first().click();
  await expect(page.getByRole("alert")).toContainText("The doors of the auditorium are stuck.");
  await page.unroute(room);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(desk(page)).toBeVisible({ timeout: 40_000 });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("the whole plan fits", async ({ page }) => {
    await open(page);
    await enter(page);
    for (const seat of ["A1", "A14", "H1", "H14"]) {
      const box = (await desk(page).locator(`[data-seat="${seat}"]`).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
    }
    await expect(desk(page).getByRole("button", { name: "Buy" })).toBeInViewport();
  });
});
