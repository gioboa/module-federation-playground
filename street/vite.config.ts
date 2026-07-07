import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { MANIFESTS, serve } from "../addresses.ts";

// No remotes here: the street learns who is selling from public/market.json.
export default defineConfig({
  server: serve("street"),
  preview: serve("street"),
  build: { target: "esnext" },
  define: {
    "import.meta.env.CASSA": JSON.stringify(MANIFESTS.cassa),
    "import.meta.env.FIORI": JSON.stringify(MANIFESTS.fiori),
  },
  plugins: [
    federation({
      name: "street",
      shareStrategy: "loaded-first",
      shared: { "@bancarelle/market": { singleton: true } },
      dts: false,
    }),
  ],
});
