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
  ).map((browserName) => ({ name: browserName, use: { browserName } })),
  workers: 4,
  testDir: "tests",
  use: {
    baseURL: "http://localhost:5173",
    viewport: { width: 1440, height: 900 },
  },
  webServer: [5174, 5175, 5176, 5177, 5173].map((port, i) => ({
    command:
      (useDevServer(port) ? "npx vite " : "npx vite preview ") +
      ["renderer", "atlas", "console-ui", "flight", "shell"][i],
    url: "http://localhost:" + port + (port === 5177 ? "/flight/" : "/"),
  })),
});
