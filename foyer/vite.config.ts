import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { MANIFESTS, serve } from "../addresses.ts";

const remote = (name: "room" | "boxoffice") => ({ type: "module", name, entry: MANIFESTS[name] });

// The rooms of the building are known here. The films are not: they come from public/programme.json.
export default defineConfig({
  server: serve("foyer"),
  preview: serve("foyer"),
  build: { target: "esnext" },
  plugins: [
    react(),
    federation({
      name: "foyer",
      remotes: { room: remote("room"), boxoffice: remote("boxoffice") },
      shareStrategy: "loaded-first",
      shared: { "@controcampo/projector": { singleton: true } },
      dev: { remoteHmr: true },
      experiments: {
        // The Vite remotes use this copy of the federation runtime instead of their own.
        provideExternalRuntime: true,
        // In dev these two run inside this server, so that an edit shows at once.
        localRemotes: { room: "../room", boxoffice: "../boxoffice" },
      },
      dts: false,
    }),
  ],
});
