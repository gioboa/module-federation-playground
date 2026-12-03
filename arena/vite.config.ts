import { federation } from "@module-federation/vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import { MANIFESTS, serve } from "../addresses.ts";

const remote = (name: "stage" | "analyst") => ({ type: "module", name, entry: MANIFESTS[name] });

// The stage and the analyst are known here. The players are not: they come from public/club.json.
export default defineConfig({
  server: serve("arena"),
  preview: serve("arena"),
  build: { target: "esnext" },
  plugins: [
    svelte(),
    federation({
      name: "arena",
      remotes: { stage: remote("stage"), analyst: remote("analyst") },
      shareStrategy: "loaded-first",
      shared: { "@vetro/court": { singleton: true } },
      dev: { remoteHmr: true },
      experiments: {
        // The Vite remotes use this copy of the federation runtime instead of their own.
        provideExternalRuntime: true,
        // In dev these two run inside this server, so that an edit shows at once.
        localRemotes: { stage: "../stage", analyst: "../analyst" },
      },
      dts: false,
    }),
  ],
});
