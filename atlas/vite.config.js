import { app } from "../federation.js";
export default app("atlas", 5175, {
  filename: "remoteEntry.js",
  manifest: true,
  exposes: { "./api": "./api.js" },
});
