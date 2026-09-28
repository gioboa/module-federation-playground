import { writeCredits } from "@controcampo/projector/credits";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { projectorShare, remoteBuild, serve } from "../../addresses.ts";

// Relative, so the font is found next to this app and not in the foyer.
export default defineConfig({
  base: "./",
  server: serve("meridiana"),
  preview: serve("meridiana"),
  build: remoteBuild("src/titles.ts"),
  plugins: [
    federation({
      name: "meridiana",
      filename: "remoteEntry.js",
      exposes: { "./titles": "./src/titles.ts" },
      manifest: {
        additionalData: writeCredits({
          title: "Meridiana", director: "Livia Morandi", year: 2026, minutes: 104, still: 20.5,
          line: "On the longest day of the year, a village agrees to live without clocks.",
          paper: "#fdf3dd", ink: "#2a1a4a", accent: "#d9780f",
        }),
      },
      shared: projectorShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
