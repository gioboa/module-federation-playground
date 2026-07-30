import { writeSign } from "@bancarelle/market/sign";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { marketShare, remoteBuild, serve } from "../../addresses.ts";

// Not in the street's directory: it comes when somebody gives its address.
export default defineConfig({
  server: serve("fiori"),
  preview: serve("fiori"),
  build: remoteBuild("src/stall.ts"),
  plugins: [
    federation({
      name: "fiori",
      filename: "remoteEntry.js",
      exposes: { "./stall": "./src/stall.ts" },
      manifest: {
        additionalData: writeSign({
          title: "Fiori",
          trade: "Bouquets, one stem at a time.",
          color: "#d8548f",
          ink: "#711d45",
        }),
      },
      shared: { ...marketShare, lit: { singleton: true } },
      dts: false,
    }),
  ],
});
