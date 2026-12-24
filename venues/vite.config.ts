import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../addresses.ts";

// Has no dev script: in dev the arena runs it, through experiments.localRemotes.
export default defineConfig({
  server: serve("venues"),
  preview: serve("venues"),
  build: remoteBuild("src/bay.ts"),
  plugins: [
    federation({
      name: "venues",
      filename: "remoteEntry.js",
      // One expose for each place, so that only the one on show is loaded.
      exposes: {
        "./bay": "./src/bay.ts",
        "./seville": "./src/seville.ts",
        "./boca": "./src/boca.ts",
        "./rio": "./src/rio.ts",
        "./moon": "./src/moon.ts",
      },
      manifest: true,
      // The stage brings Three.js. Two copies could not draw one scene.
      shared: { three: { singleton: true, import: false } },
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
