import { ModuleFederationPlugin } from "@module-federation/enhanced/rspack";
import { defineConfig } from "@rspack/cli";

const port = 5206;
const headers = { "Access-Control-Allow-Origin": "*" };

// The odd one out: an Rspack container in the classic "var" format.
export default defineConfig({
  mode: "development",
  devtool: false,
  entry: {},
  context: import.meta.dirname,
  output: { publicPath: `http://localhost:${port}/`, uniqueName: "voltage_scope", clean: true },
  resolve: { extensions: [".ts", ".js"] },
  module: {
    rules: [
      {
        test: /\.ts$/,
        loader: "builtin:swc-loader",
        options: { jsc: { parser: { syntax: "typescript" }, target: "es2022" } },
        type: "javascript/auto",
      },
      { test: /\.glsl$/, type: "asset/source" },
    ],
  },
  devServer: { port, headers, hot: false, liveReload: false, client: false },
  plugins: [
    new ModuleFederationPlugin({
      name: "voltage_scope",
      filename: "remoteEntry.js",
      exposes: { "./module": "./src/module.ts" },
      shared: { "@voltage/core": { singleton: true, import: false, requiredVersion: "^1.0.0" } },
      dts: false,
    }),
  ],
});
