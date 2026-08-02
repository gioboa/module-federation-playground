import { defineConfig } from "@playwright/test";
import { type App, MANIFESTS, origin } from "./addresses.ts";

const dev = Boolean(process.env.MARKET_DEV);
const browsers = process.env.ALL_BROWSERS ? (["chromium", "firefox", "webkit"] as const) : (["chromium"] as const);

const servers = { street: origin("street"), ...MANIFESTS } satisfies Record<App, string>;

export default defineConfig({
  testDir: "tests",
  testIgnore: process.env.SCREENSHOTS ? undefined : "**/screenshots.spec.ts",
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  workers: process.env.CI ? 2 : 6,
  // Eight dev servers compile on their first request.
  expect: { timeout: dev ? 20_000 : 8_000 },
  timeout: dev ? 60_000 : 30_000,
  use: {
    baseURL: origin("street"),
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
  },
  projects: browsers.map((browserName) => ({ name: browserName, use: { browserName } })),
  webServer: Object.entries(servers).map(([app, url]) => ({
    command: `pnpm --filter @bancarelle/${app} ${dev ? "dev" : "preview"}`,
    url,
    reuseExistingServer: !process.env.CI,
  })),
});
