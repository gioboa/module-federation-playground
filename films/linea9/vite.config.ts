import { writeCredits } from "@controcampo/projector/credits";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { projectorShare, remoteBuild, serve } from "../../addresses.ts";

// On Vite 7, unlike the others. The base is relative, so the font is found next to this app.
export default defineConfig({
  base: "./",
  server: serve("linea9"),
  preview: serve("linea9"),
  build: remoteBuild("src/titles.ts"),
  plugins: [
    federation({
      name: "linea9",
      filename: "remoteEntry.js",
      exposes: { "./titles": "./src/titles.ts" },
      manifest: {
        additionalData: writeCredits({
          title: "Linea 9", director: "Tommaso Greco", year: 2025, minutes: 91, still: 21,
          line: "A night driver keeps finding the same letter, one station further every time.",
          paper: "#f4f5f2", ink: "#16181d", accent: "#d81e2c",
        }),
      },
      shared: projectorShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
