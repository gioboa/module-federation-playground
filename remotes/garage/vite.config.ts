import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { hostOnly, remoteBuild, serve } from "../../federation.ts";

const server = serve("garage");

// Exposes a Mithril component, which the shell renders in its own tree.
export default defineConfig({
  base: `${server.origin}/`,
  server,
  preview: server,
  build: remoteBuild("src/vehicle.ts"),
  plugins: [
    federation({
      name: "garage",
      dts: false,
      filename: "remoteEntry.js",
      exposes: { "./Vehicle": "./src/vehicle.ts" },
      shared: {
        ...hostOnly,
        // Redraws are global to a copy of Mithril, so there must be one.
        mithril: { singleton: true },
      },
    }),
  ],
});
