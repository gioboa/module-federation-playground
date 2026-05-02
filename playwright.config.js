import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  use: {
    baseURL: "http://localhost:5173",
    viewport: { width: 1440, height: 900 },
  },
  webServer: [5174, 5175, 5173].map((port, i) => ({
    command:
      (process.env.ORBIT_DEV ? "npx vite " : "npx vite preview ") +
      ["renderer", "atlas", "shell"][i],
    url: "http://localhost:" + port,
  })),
});
