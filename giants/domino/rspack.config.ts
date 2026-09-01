import type { GiantSign } from "@colossi/arena/sign";
import { ModuleFederationPlugin } from "@module-federation/enhanced/rspack";
import { defineConfig } from "@rspack/cli";
import { type Compiler, rspack } from "@rspack/core";
import { origin, PORTS, toyShare } from "../../addresses.ts";

/** The hook for extra data reaches only mf-stats.json here, so the sign is added to the finished manifest. */
class SignPlugin {
  sign: GiantSign;

  constructor(sign: GiantSign) {
    this.sign = sign;
  }

  apply(compiler: Compiler) {
    compiler.hooks.thisCompilation.tap("SignPlugin", (compilation) => {
      const stage = rspack.Compilation.PROCESS_ASSETS_STAGE_REPORT;
      compilation.hooks.processAssets.tap({ name: "SignPlugin", stage }, () => {
        compilation.updateAsset("mf-manifest.json", (manifest) => {
          const content = JSON.parse(manifest.source().toString());
          return new rspack.sources.RawSource(JSON.stringify({ ...content, giant: this.sign }));
        });
      });
    });
  }
}

// The only giant without Vite: a classic script container that borrows Three.js from a Vite host.
export default defineConfig({
  mode: "development",
  devtool: false,
  entry: {},
  context: import.meta.dirname,
  output: { publicPath: `${origin("domino")}/`, uniqueName: "domino", clean: true },
  resolve: { extensions: [".ts", ".js"] },
  module: {
    rules: [
      {
        test: /\.ts$/,
        loader: "builtin:swc-loader",
        options: { jsc: { parser: { syntax: "typescript" }, target: "es2022" } },
        type: "javascript/auto",
      },
    ],
  },
  devServer: {
    port: PORTS.domino,
    headers: { "Access-Control-Allow-Origin": "*" },
    hot: false,
    liveReload: false,
    client: false,
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "domino",
      filename: "remoteEntry.js",
      exposes: { "./giant": "./src/giant.ts", "./weapon": "./src/weapon.ts" },
      manifest: true,
      // package.json says "catalog:", which Rspack cannot read as a version.
      shared: {
        "@colossi/arena": { ...toyShare["@colossi/arena"], requiredVersion: "^1.0.0" },
        three: { ...toyShare.three, requiredVersion: "^0.188.0" },
      },
      dts: false,
    }),
    new SignPlugin({
      title: "Domino",
      epithet: "One push and everything falls. On you.",
      weapon: "Double six",
      world: { skyTop: "#f7b500", skyLow: "#fff3b8", floor: "#fffdf2", line: "#2b2b33", bullet: "#e02d1b", ink: "#26262e" },
    }),
  ],
});
