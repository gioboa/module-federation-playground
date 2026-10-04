import type { Credits } from "@controcampo/projector/credits";
import { ModuleFederationPlugin } from "@module-federation/enhanced/rspack";
import { defineConfig } from "@rspack/cli";
import { type Compiler, rspack } from "@rspack/core";
import { origin, PORTS, projectorShare } from "../../addresses.ts";

/** The hook for extra data reaches only mf-stats.json here, so the credits are added to the finished manifest. */
class CreditsPlugin {
  credits: Credits;

  constructor(credits: Credits) {
    this.credits = credits;
  }

  apply(compiler: Compiler) {
    compiler.hooks.thisCompilation.tap("CreditsPlugin", (compilation) => {
      const stage = rspack.Compilation.PROCESS_ASSETS_STAGE_REPORT;
      compilation.hooks.processAssets.tap({ name: "CreditsPlugin", stage }, () => {
        compilation.updateAsset("mf-manifest.json", (manifest) => {
          const content = JSON.parse(manifest.source().toString());
          return new rspack.sources.RawSource(JSON.stringify({ ...content, film: this.credits }));
        });
      });
    });
  }
}

// The only film without Vite: a classic script container in a Vite host.
export default defineConfig({
  mode: "development",
  devtool: false,
  entry: {},
  context: import.meta.dirname,
  output: { publicPath: `${origin("contrappunto")}/`, uniqueName: "contrappunto", clean: true },
  resolve: { extensions: [".ts", ".js"] },
  module: {
    rules: [
      {
        test: /\.ts$/,
        loader: "builtin:swc-loader",
        options: { jsc: { parser: { syntax: "typescript" }, target: "es2022" } },
        type: "javascript/auto",
      },
      { test: /\.woff2$/, type: "asset/resource" },
    ],
  },
  devServer: {
    port: PORTS.contrappunto,
    headers: { "Access-Control-Allow-Origin": "*" },
    hot: false,
    liveReload: false,
    client: false,
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "contrappunto",
      filename: "remoteEntry.js",
      exposes: { "./titles": "./src/titles.ts" },
      manifest: true,
      shared: { "@controcampo/projector": { ...projectorShare["@controcampo/projector"], requiredVersion: "^1.0.0" } },
      dts: false,
    }),
    new CreditsPlugin({
      title: "Contrappunto", director: "Ettore Vanni", year: 2024, minutes: 88, still: 18,
      line: "Twelve pianists, one apartment block, and walls that hide nothing.",
      paper: "#eef0fb", ink: "#141a4d", accent: "#2540d8",
    }),
  ],
});
