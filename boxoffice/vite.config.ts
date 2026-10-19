import { federation } from "@module-federation/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../addresses.ts";
import federationConfig from "./module-federation.config.ts";

// Has no dev script: in dev the foyer runs it, through experiments.localRemotes.
export default defineConfig({
  server: serve("boxoffice"),
  preview: serve("boxoffice"),
  // After an edit only the changed chunk gets a new name, and the others stay in the cache.
  build: { ...remoteBuild("src/booking.ts"), chunkImportMap: true },
  plugins: [vue(), federation(federationConfig)],
});
