import { ModuleFederationPlugin } from "@module-federation/enhanced/rspack";
import { defineConfig } from "@rspack/cli";
import { rspack } from "@rspack/core";
import { MANIFESTS, marketShare, origin, PORTS } from "../../addresses.ts";

const typescript = (tsx: boolean) => ({
  test: tsx ? /\.tsx$/ : /\.ts$/,
  loader: "builtin:swc-loader",
  options: {
    jsc: { parser: { syntax: "typescript", tsx }, transform: { react: { runtime: "automatic" } }, target: "es2022" },
  },
  type: "javascript/auto",
});

// The only app without Vite. It is loaded by a Vite host, and loads a Vite remote.
export default defineConfig({
  mode: "development",
  devtool: false,
  entry: {},
  context: import.meta.dirname,
  output: { publicPath: `${origin("cassa")}/`, uniqueName: "cassa", clean: true },
  resolve: { extensions: [".tsx", ".ts", ".js"] },
  module: {
    rules: [
      typescript(false),
      typescript(true),
      { test: /\.css$/, use: [rspack.CssExtractRspackPlugin.loader, "css-loader"], type: "javascript/auto" },
    ],
  },
  devServer: {
    port: PORTS.cassa,
    headers: { "Access-Control-Allow-Origin": "*" },
    hot: false,
    liveReload: false,
    client: false,
  },
  plugins: [
    new rspack.CssExtractRspackPlugin(),
    new ModuleFederationPlugin({
      name: "cassa",
      filename: "remoteEntry.js",
      exposes: { "./till": "./src/mount.tsx" },
      remotes: { offers: `offers@${MANIFESTS.offers}` },
      shared: {
        "@bancarelle/market": { ...marketShare["@bancarelle/market"], requiredVersion: "^1.0.0" },
        // package.json says "catalog:", which Rspack cannot read as a version.
        react: { singleton: true, requiredVersion: "^19.0.0" },
        "react-dom": { singleton: true, requiredVersion: "^19.0.0" },
      },
      manifest: true,
      dts: false,
    }),
  ],
});
