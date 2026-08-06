import { MANIFESTS } from "../addresses.ts";
import { callFlorist, expect, openTill, stall, test, walkTo } from "./market.ts";

test("shopping at every stall earns the biggest discount", async ({ page }) => {
  await page.goto("/");
  await stall(page, "Terra").getByRole("button", { name: /Fire it/ }).click();
  await stall(page, "Lume").getByRole("button", { name: /Hang it up/ }).click();

  const till = await openTill(page);
  await expect(till.getByText("Buy from 1 more stall and the street takes 5% off.")).toBeVisible();
  await expect(till.getByRole("button", { name: "Pay €36.00" })).toBeVisible();
  await till.getByRole("button", { name: "Close the till" }).click();

  await (await walkTo(page, "Solco")).getByRole("button", { name: /Take it/ }).click();
  const frutta = await walkTo(page, "Frutta");
  await frutta.getByRole("button", { name: /Peaches/ }).click();
  await frutta.getByRole("button", { name: /Bag it/ }).click();
  await callFlorist(page);
  await stall(page, "Fiori").getByRole("button", { name: /Wrap it/ }).click();

  await openTill(page);
  await expect(till.getByText("Street discount, 15%")).toBeVisible();
  await till.getByRole("button", { name: /^Pay/ }).click();
  await expect(till.getByRole("heading", { name: "Grazie!" })).toBeVisible();
  for (const name of ["Terra", "Lume", "Solco", "Frutta", "Fiori"]) {
    await expect(till.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  await till.getByRole("button", { name: "Close the till" }).click();
  await expect(page.getByRole("button", { name: "Basket 0" })).toBeVisible();
});

test("the basket survives a reload and reaches other tabs", async ({ page, context }) => {
  await page.goto("/");
  await stall(page, "Lume").getByRole("button", { name: /Hang it up/ }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Basket 1" })).toBeVisible();

  const other = await context.newPage();
  await other.goto("/");
  await stall(other, "Terra").getByRole("button", { name: /Fire it/ }).click();
  await expect(page.getByRole("button", { name: "Basket 2" })).toBeVisible();
});

test("an empty basket says so", async ({ page }) => {
  await page.goto("/");
  await expect((await openTill(page)).getByRole("heading", { name: "Your basket is empty" })).toBeVisible();
});

test("without a cashier the basket is safe, and calling again helps", async ({ page }) => {
  await page.route(MANIFESTS.cassa, (route) => route.abort());
  await page.goto("/");
  const till = await openTill(page);
  await expect(till.getByRole("status")).toHaveText("The cashier is not there. Your basket is safe.");
  await page.unroute(MANIFESTS.cassa);
  await till.getByRole("button", { name: "Call again" }).click();
  await expect(till.getByRole("heading", { name: "Your basket is empty" })).toBeVisible();
});

test("the till and Terra run on one copy of React", async ({ page }) => {
  await page.goto("/");
  await expect(stall(page, "Terra").getByRole("button", { name: /Fire it/ })).toBeVisible();
  await expect((await openTill(page)).getByRole("heading")).toBeVisible();
  const users = await page.evaluate(() => {
    const { __FEDERATION__ } = globalThis as unknown as {
      __FEDERATION__: { __SHARE__: Record<string, Record<string, Record<string, Record<string, { useIn?: string[] }>>>> };
    };
    const used = Object.values(__FEDERATION__.__SHARE__).flatMap((scopes) =>
      Object.values(scopes.default?.react ?? {}).filter((share) => share.useIn?.length),
    );
    return [...new Set(used)].map((share) => share.useIn);
  });
  expect(users).toHaveLength(1);
});
