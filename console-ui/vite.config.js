import react from "@vitejs/plugin-react";
import { app, consume } from "../federation.js";
export default app(
  "controls",
  5176,
  {
    filename: "remoteEntry.js",
    shared: consume,
    exposes: { "./panel": "./panel.jsx" },
  },
  [react({ refreshExclude: /\.jsx$/ })],
);
