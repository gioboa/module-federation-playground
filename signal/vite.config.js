import { svelte } from "@sveltejs/vite-plugin-svelte";
import { app } from "../federation.js";
export default app(
  "signal",
  5178,
  {
    filename: "signal-[hash].js",
    manifest: true,
    exposes: { "./clock": "./Clock.svelte" },
  },
  [svelte({ compilerOptions: { customElement: true } })],
  "/radio/",
);
