import { federation } from "@module-federation/vite";
import { writeCard } from "@vetro/court/card";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../../addresses.ts";

export default defineConfig({
  base: "./",
  server: serve("galan"),
  preview: serve("galan"),
  build: remoteBuild("src/player.ts"),
  plugins: [
    federation({
      name: "galan",
      filename: "remoteEntry.js",
      exposes: { "./player": "./src/player.ts" },
      // The card is in the manifest, so the club can show it before it loads any code.
      manifest: {
        additionalData: writeCard({
          name: "Galán", hand: "right", built: "Vite 8",
          style: "Gets everything back, high and deep, until somebody else loses patience.",
          skills: { speed: 0.6, power: 0.3, touch: 0.9 },
          kit: { shirt: "#bfe3f2", trim: "#16285a", shorts: "#16285a", shoes: "#f0622a", racket: { brand: "adidas", color: "#e9edf2", ink: "#10131a" } },
        }),
      },
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
