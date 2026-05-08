import { defineConfig } from "@playwright/test";

const dev = Boolean(process.env.VOLTAGE_DEV);
const shots = Boolean(process.env.SCREENSHOTS);
const servers = {
  host: 5200,
  steps: 5201,
  voice: 5202,
  drums: 5203,
  echo: 5204,
  chaos: 5205,
  scope: 5206,
};
const health: Record<string, string> = {
  host: "/rack.json",
  voice: "/units/voice/mf-manifest.json",
  drums: "/drums-manifest.json",
  echo: "/mf-manifest.json",
};

export default defineConfig({
  testDir: "tests",
  testIgnore: shots ? undefined : "**/screenshots.spec.ts",
  forbidOnly: Boolean(process.env.CI),
  fullyParallel: true,
  // Every page runs an audio graph and a shader: do not starve them.
  workers: process.env.ALL_BROWSERS ? 1 : 3,
  use: {
    baseURL: "http://localhost:5200",
    viewport: { width: 1440, height: 1000 },
    trace: "retain-on-failure",
  },
  projects: (process.env.ALL_BROWSERS ? ["chromium", "firefox", "webkit"] : ["chromium"]).map(
    (browserName) => ({
      name: browserName,
      use: {
        browserName: browserName as "chromium",
        ...(browserName === "chromium" && {
          launchOptions: { args: ["--autoplay-policy=no-user-gesture-required"] },
        }),
      },
    }),
  ),
  webServer: Object.entries(servers).map(([name, port]) => ({
    command: `pnpm --filter @voltage/${name} ${dev ? "dev" : "preview"}`,
    url: `http://localhost:${port}${health[name] ?? "/remoteEntry.js"}`,
    reuseExistingServer: !process.env.CI,
  })),
});
