import { createModuleFederationConfig } from "@module-federation/vite";
import { arenaShare } from "../../addresses.ts";

export default createModuleFederationConfig({
  name: "title",
  filename: "remoteEntry.js",
  exposes: { "./title": "./src/title.ts" },
  manifest: true,
  shared: arenaShare,
  experiments: { externalRuntime: true },
  dts: false,
});
