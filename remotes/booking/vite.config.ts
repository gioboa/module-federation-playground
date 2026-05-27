import { fileURLToPath } from "node:url";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { hostOnly, pricing, remoteBuild, serve } from "../../federation.ts";

const server = serve("booking");

// A remote that is also a host: it loads pricing by itself.
export default defineConfig({
  base: `${server.origin}/`,
  server,
  preview: server,
  build: remoteBuild("src/mount.ts"),
  plugins: [
    federation({
      name: "booking",
      dts: false,
      manifest: true,
      exposes: { "./mount": "./src/mount.ts" },
      remotes: { pricing },
      runtimePlugins: [fileURLToPath(new URL("../../canary-plugin.ts", import.meta.url))],
      shared: hostOnly,
    }),
  ],
});
