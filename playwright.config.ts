import { defineConfig } from "@playwright/test";
import { type App, MANIFESTS, origin } from "./addresses.ts";

const dev = Boolean(process.env.COLOSSI_DEV);
const servers = { stage: origin("stage"), ...MANIFESTS } satisfies Record<App, string>;

export default defineConfig({
  testDir: "tests",
  testIgnore: process.env.SCREENSHOTS ? undefined : "**/screenshots.spec.ts",
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  // Every page draws a 3D arena, often without a graphics card.
  workers: process.env.CI ? 1 : 4,
  expect: { timeout: 15_000 },
  timeout: 90_000,
  use: {
    baseURL: origin("stage"),
    viewport: { width: 1280, height: 800 },
    trace: "retain-on-failure",
  },
  webServer: Object.entries(servers).map(([app, url]) => ({
    command: `pnpm --filter @colossi/${app} ${dev ? "dev" : "preview"}`,
    url,
    reuseExistingServer: !process.env.CI,
  })),
});
