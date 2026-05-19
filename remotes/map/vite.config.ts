import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { plugin as elm } from "vite-plugin-elm";
import { hostOnly, remoteBuild, serve } from "../../federation.ts";

const server = serve("map");

// Served from a subpath with a hashed entry, as behind a CDN prefix.
export default defineConfig(({ command }) => ({
  base: `${server.origin}/motorway/`,
  server,
  preview: server,
  build: remoteBuild("src/mount.ts"),
  plugins: [
    elm({ debug: false, optimize: command === "build" }),
    federation({
      name: "map",
      dts: false,
      manifest: true,
      filename: "assets/entry-[hash].js",
      exposes: { "./mount": "./src/mount.ts" },
      shared: hostOnly,
    }),
  ],
}));
