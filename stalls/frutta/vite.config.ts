import { writeSign } from "@bancarelle/market/sign";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import { MANIFESTS, marketShare, remoteBuild, serve } from "../../addresses.ts";

// On Vite 7, unlike the others. A stall for the street, and a host for the prices.
export default defineConfig({
  server: serve("frutta"),
  preview: serve("frutta"),
  build: remoteBuild("src/stall.tsx"),
  plugins: [
    solid(),
    federation({
      name: "frutta",
      filename: "remoteEntry.js",
      exposes: { "./stall": "./src/stall.tsx" },
      remotes: { offers: { type: "module", name: "offers", entry: MANIFESTS.offers } },
      manifest: {
        additionalData: writeSign({
          title: "Frutta",
          trade: "Fruit by weight. Cheaper every minute after noon.",
          color: "#4b9b46",
          ink: "#1d4a1f",
        }),
      },
      shared: { ...marketShare, "solid-js": { singleton: true } },
      dts: false,
    }),
  ],
});
