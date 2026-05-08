import { defineConfig } from "vite";
import { build, serve, unit } from "../federation.ts";

const server = serve(5205);

// Built with Vite 7 (Rollup) while the rest of the rack is on Vite 8 (Rolldown).
export default defineConfig({
  base: `${server.origin}/`,
  server,
  preview: server,
  build: {
    ...build(),
    // AudioWorklet modules need a real URL, not an inlined data: URI.
    assetsInlineLimit: 0,
  },
  plugins: [unit("chaos", { filename: "remoteEntry.js" })],
});
