import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { hostOnly, remoteBuild, serve } from "../../federation.ts";

// One source, two releases. The canary is the same remote on another origin.
const canary = Boolean(process.env.CANARY);
const server = serve(canary ? "canary" : "pricing");

// Built with Vite 7 (Rollup). Its consumers are on Vite 8 (Rolldown).
export default defineConfig({
  base: `${server.origin}/`,
  cacheDir: `node_modules/.vite-${canary ? "canary" : "stable"}`,
  server,
  preview: server,
  define: { __RELEASE__: JSON.stringify(canary ? "canary" : "stable") },
  build: { ...remoteBuild("src/quote.ts"), outDir: canary ? "dist-canary" : "dist" },
  plugins: [
    federation({
      name: "pricing",
      dts: false,
      manifest: true,
      exposes: { "./quote": "./src/quote.ts" },
      shared: hostOnly,
    }),
  ],
});
