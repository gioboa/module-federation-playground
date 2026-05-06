import { services } from "./services.js";
import { defineConfig } from "@playwright/test";
function useDevServer(port) {
  if (process.env.ORBIT_MIXED === "shell") return port === 5173;
  if (process.env.ORBIT_MIXED === "remotes") return port !== 5173;
  return Boolean(process.env.ORBIT_DEV);
}
export default defineConfig({
  projects: (process.env.ALL_BROWSERS
    ? ["chromium", "firefox", "webkit"]
    : ["chromium"]
  ).map((browserName) => ({
    name: browserName,
    use: { browserName },
    workers: process.env.ALL_BROWSERS ? 1 : 4,
  })),
  workers: process.env.CI && process.env.ALL_BROWSERS ? 2 : 4,
  testDir: "tests",
  use: {
    baseURL: "http://localhost:5173",
    viewport: { width: 1440, height: 900 },
  },
  webServer: services.map(([dir, port, base = "/"]) => ({
    command:
      (useDevServer(port)
        ? "node node_modules/vite/bin/vite.js "
        : "node node_modules/vite/bin/vite.js preview ") + dir,
    url: "http://localhost:" + port + base,
  })),
});
