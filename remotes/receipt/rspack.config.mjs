import { ModuleFederationPlugin } from "@module-federation/enhanced/rspack";
import { defineConfig } from "@rspack/cli";

const port = 5305;

// An Rspack container in the classic "var" format, next to the Vite ESM ones.
export default defineConfig({
  mode: "development",
  devtool: false,
  entry: {},
  context: import.meta.dirname,
  output: { publicPath: `http://localhost:${port}/`, uniqueName: "passaggio_receipt", clean: true },
  resolve: { extensions: [".ts", ".js"] },
  module: {
    rules: [
      {
        test: /\.ts$/,
        loader: "builtin:swc-loader",
        options: { jsc: { parser: { syntax: "typescript" }, target: "es2022" } },
        type: "javascript/auto",
      },
      { resourceQuery: /raw/, type: "asset/source" },
    ],
  },
  devServer: {
    port,
    headers: { "Access-Control-Allow-Origin": "*" },
    hot: false,
    liveReload: false,
    client: false,
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "passaggio_receipt",
      filename: "remoteEntry.js",
      exposes: { "./mount": "./src/mount.ts" },
      shared: { "@passaggio/ride": { singleton: true, import: false, requiredVersion: "^1.0.0" } },
      dts: false,
    }),
  ],
});
