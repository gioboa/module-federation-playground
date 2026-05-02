import { test, expect } from "@playwright/test";
for (const endpoint of [
  "5174/remoteEntry.js",
  "5175/mf-manifest.json",
  "5175/remoteEntry.js",
]) {
  test(
    "recovers after reload when " + endpoint + " returns",
    async ({ page }) => {
      const url = "http://localhost:" + endpoint;
      let blocked = false;
      await page.route(url, (route) => {
        blocked = true;
        return route.abort();
      });
      await page.goto("/");
      await expect(page.locator("article")).toContainText(
        "Unable to load planets",
      );
      expect(blocked).toBe(true);
      await page.unroute(url);
      await page.reload();
      await expect(page.locator("h1")).toHaveText("Saturn");
      await expect(page.locator("#dock button")).toHaveCount(8);
    },
  );
}
