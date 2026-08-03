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
