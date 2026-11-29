import { createModuleFederationConfig } from "@module-federation/vite";
import { courtShare } from "../addresses.ts";

export default createModuleFederationConfig({
  name: "analyst",
  filename: "remoteEntry.js",
  exposes: {
    "./rally": "./src/rally.tsx",
    // Loaded when somebody opens the report for the first time.
    "./report": "./src/report.tsx",
  },
  manifest: true,
  shared: { ...courtShare, react: { singleton: true }, "react-dom": { singleton: true } },
  experiments: { externalRuntime: true },
  dts: false,
});
