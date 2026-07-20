import { writeSign } from "@bancarelle/market/sign";
import { createModuleFederationConfig } from "@module-federation/vite";
import { marketShare } from "../../addresses.ts";

export default createModuleFederationConfig({
  name: "lume",
  // Safe to cache forever: the manifest knows the current name.
  filename: "remoteEntry-[hash].js",
  exposes: {
    "./stall": "./src/stall.ts",
    "./string": "./src/string.ts",
  },
  manifest: {
    additionalData: writeSign({
      title: "Lume",
      trade: "Paper lanterns. What you buy is hung across the street.",
      color: "#e8a317",
      ink: "#6a4300",
      overhead: "./string",
    }),
  },
  shared: { ...marketShare, vue: { singleton: true } },
  dts: false,
});
