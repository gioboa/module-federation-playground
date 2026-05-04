import { svelte } from "@sveltejs/vite-plugin-svelte";
import { app } from "../federation.js";
export default app(
  "relay",
  5179,
  {
    filename: "relay.js",
    exposes: { "./clock": "../signal/Clock.svelte" },
  },
  [svelte({ compilerOptions: { customElement: true } })],
);
