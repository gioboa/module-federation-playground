import vue from "@vitejs/plugin-vue";
import { app, consume } from "../federation.js";
export default app(
  "flight",
  5177,
  {
    filename: "remoteEntry.js",
    manifest: true,
    shared: consume,
    exposes: { "./plot": "./plot.js" },
  },
  [vue()],
  "/flight/",
);
