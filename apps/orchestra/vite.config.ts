import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../../addresses.ts";

// Only code, with nothing to share and nothing to load, so that part of the runtime goes.
export default defineConfig({
  server: serve("orchestra"),
  preview: serve("orchestra"),
  build: remoteBuild("src/orchestra.ts"),
  plugins: [
    federation({
      name: "orchestra",
      filename: "remoteEntry.js",
      exposes: { "./orchestra": "./src/orchestra.ts" },
      manifest: true,
      disableRemote: true,
      disableShared: true,
      dts: false,
    }),
  ],
});
