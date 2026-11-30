import { federation } from "@module-federation/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../addresses.ts";
import federationConfig from "./module-federation.config.ts";

// Has no dev script: in dev the arena runs it, through experiments.localRemotes.
export default defineConfig({
  server: serve("analyst"),
  preview: serve("analyst"),
  // After an edit only the changed chunk gets a new name, and the others stay in the cache.
  build: { ...remoteBuild("src/rally.tsx"), chunkImportMap: true },
  plugins: [react(), federation(federationConfig)],
});
