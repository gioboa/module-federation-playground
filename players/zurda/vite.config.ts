import { federation } from "@module-federation/vite";
import { writeCard } from "@vetro/court/card";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../../addresses.ts";

// One major version of Vite behind the others.
export default defineConfig({
  server: serve("zurda"),
  preview: serve("zurda"),
  build: remoteBuild("src/player.ts"),
  plugins: [
    federation({
      name: "zurda",
      filename: "remoteEntry.js",
      exposes: { "./player": "./src/player.ts" },
      manifest: {
        additionalData: writeCard({
          name: "Zurda", hand: "left", built: "Vite 7",
          style: "Left-handed. Looks for the widest gap and rarely plays to where you are.",
          skills: { speed: 0.5, power: 0.55, touch: 0.65 },
        }),
      },
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
