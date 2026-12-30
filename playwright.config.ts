import { defineConfig } from "@playwright/test";
import { type App, MANIFESTS, origin } from "./addresses.ts";

const dev = Boolean(process.env.VETRO_DEV);
const all = { arena: origin("arena"), ...MANIFESTS } satisfies Record<App, string>;
// In dev the arena runs these three by itself.
const local = ["stage", "analyst", "venues"];

export default defineConfig({
  testDir: "tests",
  testIgnore: process.env.SCREENSHOTS ? undefined : "**/screenshots.spec.ts",
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  // Every page draws a whole match, often without a graphics card.
  workers: process.env.CI ? 1 : 4,
  expect: { timeout: 15_000 },
  timeout: 90_000,
  use: {
    baseURL: origin("arena"),
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  webServer: Object.entries(all)
    .filter(([app]) => !dev || !local.includes(app))
    .map(([app, url]) => ({
      command: `pnpm --filter @vetro/${app} ${dev ? "dev" : "preview"}`,
      url,
      reuseExistingServer: !process.env.CI,
    })),
});
