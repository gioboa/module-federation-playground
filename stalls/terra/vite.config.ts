import { writeSign } from "@bancarelle/market/sign";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { marketShare, remoteBuild, serve } from "../../addresses.ts";

// No React plugin: fast refresh needs a script in the host page, and the street has no React.
// Vite compiles JSX without it.
export default defineConfig({
  // Relative, so the ?url stylesheet is found next to this app and not on the street.
  base: "./",
  server: serve("terra"),
  preview: serve("terra"),
  build: remoteBuild("src/stall.tsx"),
  plugins: [
    federation({
      name: "terra",
      filename: "remoteEntry.js",
      exposes: { "./stall": "./src/stall.tsx" },
      manifest: {
        additionalData: writeSign({
          title: "Terra",
          trade: "Vases you shape yourself. Pull the clay in or out.",
          color: "#d9603b",
          ink: "#7a2a14",
        }),
      },
      // The till uses React too. Whoever opens first brings it for both.
      shared: { ...marketShare, react: { singleton: true }, "react-dom": { singleton: true } },
      dts: false,
    }),
  ],
});
