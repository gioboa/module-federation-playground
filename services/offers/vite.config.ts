import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../../addresses.ts";

// Only functions: nothing to share and nothing to load, so that part of the runtime goes.
export default defineConfig({
  server: serve("offers"),
  preview: serve("offers"),
  build: remoteBuild("src/prices.ts"),
  plugins: [
    federation({
      name: "offers",
      filename: "remoteEntry.js",
      exposes: { "./prices": "./src/prices.ts" },
      manifest: true,
      disableRemote: true,
      disableShared: true,
      dts: false,
    }),
  ],
});
