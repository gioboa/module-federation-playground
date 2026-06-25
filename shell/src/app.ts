import { ride, type Phase } from "@passaggio/ride";
import m from "mithril";
import { load } from "./federation/load.ts";
import { RemoteView } from "./federation/remote-view.ts";
import styles from "./views/app.module.css";
import { releaseSwitch } from "./views/release-switch.ts";

/** When the car is worth a look. */
const SHOWS_CAR: Phase[] = ["choosing", "arriving", "waiting"];

type Pricing = typeof import("pricing/quote");

export function App(): m.Component {
  let pricing: Pricing | undefined;
  let settled = false;
  return {
    async oninit() {
      pricing = await load<Pricing>("pricing/quote").catch(() => undefined);
      settled = true;
      m.redraw();
    },
    view() {
      const phase = ride.phase();
      const done = phase === "done";
      return [
        m("main", { class: styles.column }, [
          m("p", { class: styles.logo }, "Passaggio"),
          SHOWS_CAR.includes(phase) && m(RemoteView, { key: "car", remote: "garage/Vehicle", name: "The car" }),
          !done && m(RemoteView, { key: "panel", remote: "panel/mount", name: "The ride panel" }),
          // The receipt takes the quote function, so it waits for pricing to settle.
          done && settled &&
            m(RemoteView, {
              key: "receipt",
              remote: "passaggio_receipt/mount",
              name: "The receipt",
              options: { quote: pricing?.quote },
            }),
          releaseSwitch(),
        ].map((child, i) => m.fragment({ key: i }, [child || null]))),
        m("div", { class: styles.map }, m(RemoteView, { remote: "map/mount", name: "The map" })),
      ];
    },
  };
}
