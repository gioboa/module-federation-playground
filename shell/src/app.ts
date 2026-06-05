import m from "mithril";
import { RemoteView } from "./federation/remote-view.ts";
import { exitFor } from "./routes.ts";
import { gantry } from "./views/gantry.ts";
import { releaseSwitch } from "./views/release-switch.ts";
import { Summary } from "./views/summary.ts";

export const App: m.Component = {
  view() {
    const exit = exitFor(location.hash);
    return [
      gantry(exit),
      // The key gives each exit its own component, with its own lifecycle.
      m("main", [m(RemoteView, { key: exit.id, exit })]),
      releaseSwitch(),
      m(Summary, { exit }),
    ];
  },
};
