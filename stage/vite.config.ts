import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { courtShare, remoteBuild, serve } from "../addresses.ts";

// Has no dev script: in dev the arena runs it, through experiments.localRemotes.
export default defineConfig({
  server: serve("stage"),
  preview: serve("stage"),
  build: { ...remoteBuild("src/stage.ts"), chunkSizeWarningLimit: 900 },
  plugins: [
    federation({
      name: "stage",
      filename: "remoteEntry.js",
      exposes: { "./stage": "./src/stage.ts", "./sound": "./src/sound.ts" },
      manifest: true,
      // Nobody else needs Three.js, so it is not shared.
      shared: courtShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
