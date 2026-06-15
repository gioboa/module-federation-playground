import { fileURLToPath } from "node:url";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { PORTS, remotes } from "../federation.ts";

const server = { port: PORTS.shell, strictPort: true };

export default defineConfig({
  server,
  preview: server,
  build: { target: "esnext" },
  plugins: [
    federation({
      name: "shell",
      dts: false,
      remotes,
      // Remotes load when a view needs them, not when the page starts.
      shareStrategy: "loaded-first",
      runtimePlugins: [fileURLToPath(new URL("../canary-plugin.ts", import.meta.url))],
      shared: {
        "@passaggio/ride": { singleton: true },
        mithril: { singleton: true },
      },
    }),
  ],
});
