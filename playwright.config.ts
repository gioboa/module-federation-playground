import { defineConfig } from "@playwright/test";
import { type App, MANIFESTS, origin } from "./addresses.ts";

const dev = Boolean(process.env.CINEMA_DEV);
const all = { foyer: origin("foyer"), ...MANIFESTS } satisfies Record<App, string>;
// In dev the foyer runs these two by itself.
const local = ["room", "boxoffice"];

export default defineConfig({
  testDir: "tests",
  testIgnore: process.env.SCREENSHOTS ? undefined : "**/screenshots.spec.ts",
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  // Every page draws a film, and often a whole auditorium, without a graphics card.
  workers: process.env.CI ? 1 : 4,
  expect: { timeout: 15_000 },
  timeout: 90_000,
  use: {
    baseURL: origin("foyer"),
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  webServer: Object.entries(all)
    .filter(([app]) => !dev || !local.includes(app))
    .map(([app, url]) => ({
      command: `pnpm --filter @controcampo/${app} ${dev ? "dev" : "preview"}`,
      url,
      reuseExistingServer: !process.env.CI,
    })),
});
