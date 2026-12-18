import { federation } from "@module-federation/vite";
import { writeCard } from "@vetro/court/card";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../../addresses.ts";

// One major version of Vite behind the others.
export default defineConfig({
  server: serve("paquito"),
  preview: serve("paquito"),
  build: remoteBuild("src/player.ts"),
  plugins: [
    federation({
      name: "paquito",
      filename: "remoteEntry.js",
      exposes: { "./player": "./src/player.ts" },
      manifest: {
        additionalData: writeCard({
          name: "Paquito", hand: "right", built: "Vite 7",
          style: "Looks for the widest gap and rarely plays to where you are.",
          skills: { speed: 0.5, power: 0.55, touch: 0.65 },
          kit: { shirt: "#f3f1e8", trim: "#b9e23a", shorts: "#1d3b32", shoes: "#ffffff", racket: { brand: "Babolat", color: "#1a1c22", ink: "#b9e23a" } },
        }),
      },
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
