import { ModuleFederationPlugin } from "@module-federation/enhanced/rspack";
import { defineConfig } from "@rspack/cli";
import { origin, PORTS } from "../../addresses.ts";
import { CardPlugin } from "../card-plugin.ts";

// A classic script container, in a host built with Vite.
export default defineConfig({
  mode: "development",
  devtool: false,
  entry: {},
  context: import.meta.dirname,
  output: { publicPath: `${origin("cannone")}/`, uniqueName: "cannone", clean: true },
  resolve: { extensions: [".ts", ".js"] },
  module: {
    rules: [{
      test: /\.ts$/,
      loader: "builtin:swc-loader",
      options: { jsc: { parser: { syntax: "typescript" }, target: "es2022" } },
      type: "javascript/auto",
    }],
  },
  devServer: {
    port: PORTS.cannone,
    headers: { "Access-Control-Allow-Origin": "*" },
    hot: false,
    liveReload: false,
    client: false,
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "cannone",
      filename: "remoteEntry.js",
      exposes: { "./player": "./src/player.ts" },
      manifest: true,
      dts: false,
    }),
    new CardPlugin({
      name: "Cannone", hand: "right", built: "Rspack 2",
      style: "If it can be smashed, it is smashed. Sometimes it even stays in.",
      skills: { speed: 0.4, power: 0.85, touch: 0.55 },
    }),
  ],
});
