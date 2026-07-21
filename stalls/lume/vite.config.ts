import { federation } from "@module-federation/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { origin, remoteBuild, serve } from "../../addresses.ts";
import federationConfig from "./module-federation.config.ts";

// Served from a folder. The street has another origin, so the base says the whole address.
export default defineConfig({
  base: `${origin("lume")}/lume/`,
  server: serve("lume"),
  preview: serve("lume"),
  build: remoteBuild("src/stall.ts"),
  plugins: [vue(), federation(federationConfig)],
});
