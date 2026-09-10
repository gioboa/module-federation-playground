import { federation } from "@module-federation/vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { arenaShare, remoteBuild, serve } from "../../addresses.ts";

export default defineConfig({
  server: serve("hud"),
  preview: serve("hud"),
  build: remoteBuild("src/hud.ts"),
  plugins: [
    svelte(),
    federation({
      name: "hud",
      filename: "remoteEntry.js",
      exposes: { "./hud": "./src/hud.ts" },
      manifest: true,
      shared: arenaShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
