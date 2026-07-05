import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../../addresses.ts";

export default defineConfig(({ command }) => {
  // Only functions: nothing to share and nothing to load, so that part of the runtime goes.
  // Not in dev, where Vite puts these flags on the window and every other remote reads them.
  const slim = command === "build";
  return {
    server: serve("offers"),
    preview: serve("offers"),
    build: remoteBuild("src/prices.ts"),
    plugins: [
      federation({
        name: "offers",
        filename: "remoteEntry.js",
        exposes: { "./prices": "./src/prices.ts" },
        manifest: true,
        ...(slim && { disableRemote: true, disableShared: true }),
        dts: false,
      }),
    ],
  };
});
