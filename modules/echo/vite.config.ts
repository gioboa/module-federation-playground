import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import { build, serve, unit } from "../federation.ts";

const server = serve(5204);

export default defineConfig({
  base: `${server.origin}/`,
  server,
  preview: server,
  build: build("src/module.tsx"),
  plugins: [
    solid({ hot: false }),
    unit("echo", { manifest: true, exposes: { "./module": "./src/module.tsx" } }),
  ],
});
