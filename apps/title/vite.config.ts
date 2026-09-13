import { federation } from "@module-federation/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import { remoteBuild, serve } from "../../addresses.ts";
import federationConfig from "./module-federation.config.ts";

export default defineConfig({
  server: serve("title"),
  preview: serve("title"),
  build: remoteBuild("src/title.ts"),
  plugins: [vue(), federation(federationConfig)],
});
