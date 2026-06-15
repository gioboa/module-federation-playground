import { defineConfig } from "@playwright/test";
import { origin } from "./federation.ts";

const dev = Boolean(process.env.PASSAGGIO_DEV);
const browsers = process.env.ALL_BROWSERS ? (["chromium", "firefox", "webkit"] as const) : (["chromium"] as const);

/** Each workspace with the URLs that tell it is up. Pricing serves two releases. */
const servers = [
  ["shell", origin("shell")],
  ["garage", `${origin("garage")}/remoteEntry.js`],
  ["map", `${origin("map")}/city/mf-manifest.json`],
  ["pricing", `${origin("canary")}/mf-manifest.json`],
  ["panel", `${origin("panel")}/mf-manifest.json`],
  ["receipt", `${origin("receipt")}/remoteEntry.js`],
];

export default defineConfig({
  testDir: "tests",
  testIgnore: process.env.SCREENSHOTS ? undefined : "**/screenshots.spec.ts",
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  // Seven dev servers compile on their first request.
  expect: { timeout: dev ? 20_000 : 10_000 },
  timeout: 60_000,
  use: {
    baseURL: origin("shell"),
    viewport: { width: 1440, height: 960 },
    trace: "retain-on-failure",
  },
  projects: browsers.map((browserName) => ({ name: browserName, use: { browserName } })),
  webServer: servers.map(([name, url]) => ({
    command: `pnpm --filter @passaggio/${name} ${dev ? "dev" : "preview"}`,
    url,
    reuseExistingServer: !process.env.CI,
  })),
});
