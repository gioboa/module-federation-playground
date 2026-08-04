import { MANIFESTS, origin } from "../addresses.ts";
import { callFlorist, expect, stall, test, walkTo } from "./market.ts";

test("puts up every stall of the directory, in order", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Stalls" }).getByRole("button")).toHaveText([
    "Terra", "Lume", "Solco", "Frutta",
  ]);
});

test("downloads the code of a stall when somebody gets close", async ({ page }) => {
  const loaded = new Set<string>();
  page.on("request", (request) => {
    if (/remoteEntry/.test(request.url())) loaded.add(new URL(request.url()).origin);
  });
  await page.goto("/");
  await expect(stall(page, "Terra").getByRole("button", { name: /Fire it/ })).toBeVisible();
  // The awning is up, from the manifest alone.
  await expect(page.getByRole("heading", { name: "Frutta" })).toBeAttached();
  expect(loaded).not.toContain(origin("frutta"));
  expect(loaded).not.toContain(origin("cassa"));

  await walkTo(page, "Frutta");
  await expect(stall(page, "Frutta").getByRole("button", { name: /Bag it/ })).toBeVisible();
  expect(loaded).toContain(origin("frutta"));
});

test("a stall without a manifest stays closed until somebody answers", async ({ page }) => {
  await page.route(MANIFESTS.lume, (route) => route.abort());
  await page.goto("/");
  const closed = page.getByRole("region", { name: /Closed stall/ });
  await expect(closed.getByRole("status")).toHaveText("Nobody has shown up yet.");
  await expect(stall(page, "Terra").getByRole("button", { name: /Fire it/ })).toBeVisible();

  await page.unroute(MANIFESTS.lume);
  await closed.getByRole("button", { name: "Knock again" }).click();
  await expect(stall(page, "Lume").getByRole("button", { name: /Hang it up/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Stalls" }).getByRole("button").nth(1)).toHaveText("Lume");
});

test("a stall whose code fails opens when somebody knocks again", async ({ page }) => {
  const entry = `${origin("solco")}/remoteEntry.js*`;
  await page.route(entry, (route) => route.abort());
  await page.goto("/");
  const solco = await walkTo(page, "Solco");
  await expect(solco.getByRole("status")).toHaveText("Nobody is answering.");

  await page.unroute(entry);
  await solco.getByRole("button", { name: "Knock again" }).click();
  await expect(solco.getByRole("button", { name: /Take it/ })).toBeVisible();
});

test("the florist takes the free pitch and comes back after a reload", async ({ page }) => {
  await page.goto("/");
  await callFlorist(page);
  await expect(stall(page, "Fiori").getByRole("button", { name: /Wrap it/ })).toBeVisible();

  await page.reload();
  const fiori = await walkTo(page, "Fiori");
  await fiori.getByRole("button", { name: "Send Fiori home" }).click();
  await expect(fiori).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Frutta" })).toBeAttached();
  await expect(fiori).toHaveCount(0);
});

test("the free pitch explains why it turns somebody away", async ({ page }) => {
  await page.goto("/");
  const pitch = page.getByRole("region", { name: "Free pitch" });
  const ask = async (address: string) => {
    await pitch.getByLabel("Address of the stall’s manifest").fill(address);
    await pitch.getByRole("button", { name: "Set up the stall" }).click();
  };
  const answer = pitch.getByRole("status");
  await expect(page.getByRole("navigation", { name: "Stalls" }).getByRole("button")).toHaveCount(4);

  await ask(MANIFESTS.terra);
  await expect(answer).toHaveText("Terra is already on the street");
  await ask(MANIFESTS.offers);
  await expect(answer).toHaveText("offers has no stall to put up");
  await ask("http://localhost:5999/mf-manifest.json");
  await expect(answer).toHaveText("Nobody answers at that address");
  await ask("ftp://example.com/mf-manifest.json");
  await expect(answer).toHaveText("The address must start with http or https");
});

test("the wheel walks along the street", async ({ page }) => {
  await page.goto("/");
  await expect(stall(page, "Terra").getByRole("button", { name: /Fire it/ })).toBeVisible();
  await page.mouse.move(700, 850);
  await page.mouse.wheel(0, 900);
  await expect.poll(() => page.locator("#street").evaluate((street) => street.scrollLeft)).toBeGreaterThan(300);
});
