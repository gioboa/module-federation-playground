import { federation } from "@module-federation/vite";
import { writeCard } from "@vetro/court/card";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../../addresses.ts";

export default defineConfig({
  base: "./",
  server: serve("muro"),
  preview: serve("muro"),
  build: remoteBuild("src/player.ts"),
  plugins: [
    federation({
      name: "muro",
      filename: "remoteEntry.js",
      exposes: { "./player": "./src/player.ts" },
      // The card is in the manifest, so the club can show it before it loads any code.
      manifest: {
        additionalData: writeCard({
          name: "Muro", hand: "right", built: "Vite 8",
          style: "Gets everything back, high and deep, until somebody else loses patience.",
          skills: { speed: 0.6, power: 0.3, touch: 0.9 },
        }),
      },
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
