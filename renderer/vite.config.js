import { app } from "../federation.js";
export default app("renderer", 5174, {
  filename: "remoteEntry.js",
  manifest: false,
  exposes: { "./api": "./api.js" },
});
