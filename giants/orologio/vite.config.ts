import { writeSign } from "@colossi/arena/sign";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { remoteBuild, serve, toyShare } from "../../addresses.ts";

// On Vite 7, unlike the others.
export default defineConfig({
  server: serve("orologio"),
  preview: serve("orologio"),
  build: remoteBuild("src/giant.ts"),
  plugins: [
    federation({
      name: "orologio",
      filename: "remoteEntry.js",
      exposes: { "./giant": "./src/giant.ts", "./weapon": "./src/weapon.ts" },
      manifest: {
        additionalData: writeSign({
          title: "Orologio",
          epithet: "Your time is up at twelve.",
          weapon: "Second hand",
          world: { skyTop: "#3a2bb8", skyLow: "#b79bff", floor: "#efe6ff", line: "#8a6cf0", bullet: "#ff7a1a", ink: "#1a1052" },
        }),
      },
      shared: toyShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
