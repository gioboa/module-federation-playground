import { MANIFESTS, origin } from "../addresses.ts";
import { callFlorist, expect, stall, test, walkTo } from "./market.ts";

test("puts up every stall of the directory, in order", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Stalls" }).getByRole("button")).toHaveText([
    "Terra", "Lume", "Solco", "Frutta",
  ]);
});
