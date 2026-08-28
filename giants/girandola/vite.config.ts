import { writeSign } from "@colossi/arena/sign";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { remoteBuild, serve, toyShare } from "../../addresses.ts";

export default defineConfig({
  server: serve("girandola"),
  preview: serve("girandola"),
  build: remoteBuild("src/giant.ts"),
  plugins: [
    federation({
      name: "girandola",
      filename: "remoteEntry.js",
      exposes: { "./giant": "./src/giant.ts", "./weapon": "./src/weapon.ts" },
      manifest: {
        additionalData: writeSign({
          title: "Girandola",
          epithet: "She never turns the same way twice.",
          weapon: "Paper blades",
          world: { skyTop: "#ff6a4d", skyLow: "#ffd19a", floor: "#fff0d9", line: "#ff9468", bullet: "#c8173f", ink: "#5a1220" },
        }),
      },
      shared: toyShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
