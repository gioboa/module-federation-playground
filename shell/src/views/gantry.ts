import m from "mithril";
import { load } from "../federation/load.ts";
import { EXITS, type Exit } from "../routes.ts";
import styles from "./gantry.module.css";

/** Fetches a remote on hover or focus, ahead of the click. */
const warm = (remote: string) => void load(remote).catch(() => {});

/** The sign over the road: one lane per view. */
export const gantry = (current: Exit) =>
  m("header", { class: styles.gantry }, [
    m("a[href=#route]", { class: styles.logo }, "Casello"),
    m(
      "nav[aria-label=Booking steps]",
      EXITS.map((exit) =>
        m(
          "a",
          {
            href: `#${exit.id}`,
            "aria-current": exit === current ? "page" : undefined,
            onpointerenter: () => warm(exit.remote),
            onfocus: () => warm(exit.remote),
          },
          m("span", exit.label),
          m("svg[viewBox='0 0 24 24'][aria-hidden=true]", m("path", { d: "M12 3v17M5 13l7 7 7-7" })),
        ),
      ),
    ),
  ]);
