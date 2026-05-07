import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { build, serve, unit } from "../federation.ts";

// The host page has no React Refresh preamble, so hot updates are off.
const server = { ...serve(5201), hmr: false };

// Delivered as an ES module entry at the root of its origin.
export default defineConfig({
  base: `${server.origin}/`,
  server,
  preview: server,
  build: build("src/module.tsx"),
  plugins: [
    react(),
    unit("steps", {
      filename: "remoteEntry.js",
      exposes: { "./module": "./src/module.tsx" },
    }),
  ],
});
