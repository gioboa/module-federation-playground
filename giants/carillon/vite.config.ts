import { writeSign } from "@colossi/arena/sign";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { origin, remoteBuild, serve, toyShare } from "../../addresses.ts";

// Served from a folder with a hashed entry, as behind the prefix of a CDN.
export default defineConfig({
  base: `${origin("carillon")}/toys/`,
  server: serve("carillon"),
  preview: serve("carillon"),
  build: remoteBuild("src/giant.ts"),
  plugins: [
    federation({
      name: "carillon",
      filename: "remoteEntry-[hash].js",
      exposes: { "./giant": "./src/giant.ts", "./weapon": "./src/weapon.ts" },
      manifest: {
        additionalData: writeSign({
          title: "Carillon",
          epithet: "Every note is aimed at you.",
          weapon: "Echo",
          world: { skyTop: "#0fa3a0", skyLow: "#c9f2d8", floor: "#ffe3ec", line: "#ff8fb4", bullet: "#e0246f", ink: "#073b46" },
        }),
      },
      shared: toyShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
