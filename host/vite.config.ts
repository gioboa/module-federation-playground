import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";

const server = { port: 5200, strictPort: true };

export default defineConfig({
  server,
  preview: server,
  plugins: [
    federation({
      name: "host",
      dts: false,
      // No remotes here: they are read from public/rack.json at runtime.
      shared: { "@voltage/core": { singleton: true } },
    }),
  ],
});
