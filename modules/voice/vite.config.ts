import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { build, serve, unit } from "../federation.ts";

const server = serve(5202);

// Delivered through mf-manifest.json from a subpath, as behind a CDN prefix.
export default defineConfig({
  base: `${server.origin}/units/voice/`,
  server,
  preview: server,
  build: build(),
  plugins: [
    vue({ template: { compilerOptions: { isCustomElement: (tag) => tag === "volt-knob" } } }),
    unit("voice", { manifest: true, filename: "assets/entry-[hash].js" }),
  ],
});
