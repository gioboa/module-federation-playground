import { createModuleFederationConfig } from "@module-federation/vite";
import { projectorShare } from "../addresses.ts";

export default createModuleFederationConfig({
  name: "boxoffice",
  filename: "remoteEntry.js",
  exposes: {
    "./booking": "./src/booking.ts",
    "./tickets": "./src/tickets.ts",
  },
  manifest: true,
  shared: { ...projectorShare, vue: { singleton: true } },
  experiments: { externalRuntime: true },
  dts: false,
});
