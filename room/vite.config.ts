import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { projectorShare, remoteBuild, serve } from "../addresses.ts";

// Has no dev script: in dev the foyer runs it, through experiments.localRemotes.
export default defineConfig({
  server: serve("room"),
  preview: serve("room"),
  build: { ...remoteBuild("src/room.ts"), chunkSizeWarningLimit: 900 },
  plugins: [
    federation({
      name: "room",
      filename: "remoteEntry.js",
      exposes: { "./room": "./src/room.ts" },
      manifest: true,
      // Nobody else needs Three.js, so it stays a private matter.
      shared: projectorShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
