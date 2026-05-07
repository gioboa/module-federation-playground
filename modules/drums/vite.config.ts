import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { build, serve, unit } from "../federation.ts";

const server = serve(5203);

// Relative base: the build can be moved to any URL without rebuilding.
export default defineConfig(({ command }) => ({
  base: command === "build" ? "./" : "/",
  server,
  preview: server,
  build: build(),
  plugins: [
    svelte(),
    unit("drums", {
      filename: "drums.js",
      // Not "drums.json": the plugin's dev server matches the entry by prefix,
      // so /drums.js would answer for it.
      manifest: { fileName: "drums-manifest.json" },
    }),
  ],
}));
