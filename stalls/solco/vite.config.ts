import { writeSign } from "@bancarelle/market/sign";
import { federation } from "@module-federation/vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { marketShare, remoteBuild, serve } from "../../addresses.ts";

export default defineConfig({
  server: serve("solco"),
  preview: serve("solco"),
  build: remoteBuild("src/stall.ts"),
  plugins: [
    svelte(),
    federation({
      name: "solco",
      filename: "remoteEntry.js",
      exposes: { "./stall": "./src/stall.ts" },
      manifest: {
        additionalData: writeSign({
          title: "Solco",
          trade: "Records with sixteen beats. Rewrite one and we press it.",
          color: "#3d6fd1",
          ink: "#1b2f63",
        }),
      },
      // Svelte compiles itself away, so there is only the market to share.
      shared: marketShare,
      dts: false,
    }),
  ],
});
