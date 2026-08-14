import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { serve } from "../addresses.ts";

// No remotes here: the stage learns who is coming from public/roster.json.
export default defineConfig({
  server: serve("stage"),
  preview: serve("stage"),
  build: { target: "esnext", chunkSizeWarningLimit: 900 },
  plugins: [
    federation({
      name: "stage",
      shareStrategy: "loaded-first",
      shared: { "@colossi/arena": { singleton: true }, three: { singleton: true } },
      // The Vite remotes use this copy of the federation runtime instead of their own.
      experiments: { provideExternalRuntime: true },
      dts: false,
    }),
  ],
});
