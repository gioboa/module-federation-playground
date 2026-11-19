import { federation } from "@module-federation/vite";
import { writeCard } from "@vetro/court/card";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../../addresses.ts";

export default defineConfig({
  server: serve("lampo"),
  preview: serve("lampo"),
  build: remoteBuild("src/player.ts"),
  plugins: [
    federation({
      name: "lampo",
      filename: "remoteEntry.js",
      exposes: { "./player": "./src/player.ts" },
      manifest: {
        additionalData: writeCard({
          name: "Lampo", hand: "right", built: "Vite 8",
          style: "Takes the ball early and gives it back at once. Long rallies are for others.",
          skills: { speed: 0.8, power: 0.4, touch: 0.6 },
        }),
      },
      // Shares nothing and loads nobody, so those parts of its federation runtime are left out.
      disableRemote: true,
      disableShared: true,
      disableSnapshot: true,
      experiments: { rolldownNativeScan: true },
      dts: false,
    }),
  ],
});
