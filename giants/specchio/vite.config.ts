import { writeSign } from "@colossi/arena/sign";
import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";
import { MANIFESTS, remoteBuild, serve, toyShare } from "../../addresses.ts";

const weapon = (name: "girandola" | "carillon" | "domino" | "orologio") => ({ type: "module", name, entry: MANIFESTS[name] });

// Not in the roster: it comes for the encore. It is a host as well, and loads the weapons of the others.
export default defineConfig({
  server: serve("specchio"),
  preview: serve("specchio"),
  build: remoteBuild("src/giant.ts"),
  plugins: [
    federation({
      name: "specchio",
      filename: "remoteEntry.js",
      exposes: { "./giant": "./src/giant.ts", "./weapon": "./src/weapon.ts" },
      remotes: { girandola: weapon("girandola"), carillon: weapon("carillon"), domino: weapon("domino"), orologio: weapon("orologio") },
      manifest: {
        additionalData: writeSign({
          title: "Specchio",
          epithet: "Whatever you hold, it holds too.",
          weapon: "Reflection",
          world: { skyTop: "#d64a8c", skyLow: "#ffe0ec", floor: "#eafcff", line: "#7fd3e6", bullet: "#14708c", ink: "#4a0a30" },
        }),
      },
      shared: toyShare,
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
