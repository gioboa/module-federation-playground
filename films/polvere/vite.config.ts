import { writeCredits } from "@controcampo/projector/credits";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { projectorShare, remoteBuild, serve } from "../../addresses.ts";

// Not in the programme: a preview for those who know its address.
export default defineConfig({
  base: "./",
  server: serve("polvere"),
  preview: serve("polvere"),
  build: remoteBuild("src/titles.ts"),
  plugins: [
    federation({
      name: "polvere",
      filename: "remoteEntry.js",
      exposes: { "./titles": "./src/titles.ts" },
      manifest: {
        additionalData: writeCredits({
          title: "Polvere", director: "Nicola Sarti", year: 2027, minutes: 97, still: 15,
          line: "The last projectionist of a closed cinema plays one reel for nobody.",
          paper: "#e9e4da", ink: "#1b1712", accent: "#8a5a1c",
        }),
      },
      shared: projectorShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
