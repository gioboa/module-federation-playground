import { writeCredits } from "@controcampo/projector/credits";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { origin, projectorShare, remoteBuild, serve } from "../../addresses.ts";

// Behind the prefix of a CDN, with an entry that can be cached forever.
export default defineConfig({
  base: `${origin("altamarea")}/films/altamarea/`,
  server: serve("altamarea"),
  preview: serve("altamarea"),
  build: remoteBuild("src/titles.ts"),
  plugins: [
    federation({
      name: "altamarea",
      filename: "remoteEntry-[hash].js",
      exposes: { "./titles": "./src/titles.ts" },
      manifest: {
        additionalData: writeCredits({
          title: "Alta marea", director: "Sabina Dolfin", year: 2026, minutes: 118, still: 10.6,
          line: "Two sisters have one tide to empty the house they grew up in.",
          paper: "#e3efec", ink: "#0b3a42", accent: "#c8421a",
        }),
      },
      shared: projectorShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
