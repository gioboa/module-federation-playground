import { federation } from "@module-federation/vite";
import { writeCard } from "@vetro/court/card";
import { defineConfig } from "vite";
import { origin, remoteBuild, serve } from "../../addresses.ts";

// Lives in a folder of its server, and its entry gets a new name with every build. Only the manifest stays put.
export default defineConfig({
  // With the origin: a bare path in the manifest would be looked up on the server of the arena.
  base: `${origin("volpe")}/players/volpe/`,
  server: serve("volpe"),
  preview: serve("volpe"),
  build: { ...remoteBuild("src/player.ts"), chunkImportMap: true },
  plugins: [
    federation({
      name: "volpe",
      filename: "remoteEntry-[hash].js",
      exposes: { "./player": "./src/player.ts" },
      manifest: {
        additionalData: writeCard({
          name: "Volpe", hand: "right", built: "Vite 8",
          style: "Soft to the feet of those at the net, short to those who wait at the back.",
          skills: { speed: 0.5, power: 0.35, touch: 0.95 },
        }),
      },
      experiments: { externalRuntime: true },
      dts: false,
    }),
  ],
});
