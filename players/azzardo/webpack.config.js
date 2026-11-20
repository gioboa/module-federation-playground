import { ModuleFederationPlugin } from "@module-federation/enhanced/webpack";
import { origin, PORTS } from "../../addresses.ts";
import { CardPlugin } from "../card-plugin.ts";

// Not in the club's list: this one joins by address.
export default {
  mode: "development",
  devtool: false,
  entry: {},
  context: import.meta.dirname,
  output: { publicPath: `${origin("azzardo")}/`, uniqueName: "azzardo", clean: true },
  devServer: {
    port: PORTS.azzardo,
    headers: { "Access-Control-Allow-Origin": "*" },
    hot: false,
    liveReload: false,
    client: false,
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "azzardo",
      filename: "remoteEntry.js",
      exposes: { "./player": "./src/player.js" },
      manifest: true,
      dts: false,
    }),
    new CardPlugin({
      name: "Azzardo", hand: "right", built: "webpack 5",
      style: "Has no plan. Neither do the people on the other side of the net.",
      skills: { speed: 0.6, power: 0.6, touch: 0.6 },
    }),
  ],
};
