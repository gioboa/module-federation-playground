import { FLEET, formatDay, formatHour, formatMoney, STATIONS, trip } from "@casello/trip";
import m from "mithril";
import { load } from "../federation/load.ts";
import { EXITS, type Exit } from "../routes.ts";
import styles from "./summary.module.css";

type Pricing = typeof import("pricing/quote");

/** The trip so far, with its live price, under every view. */
export function Summary(): m.Component<{ exit: Exit }> {
  let pricing: Pricing | undefined;
  return {
    async oninit() {
      try {
        pricing = await load<Pricing>("pricing/quote");
        m.redraw();
      } catch (error) {
        console.warn("Prices did not load", error);
      }
    },
    view({ attrs: { exit } }) {
      const plan = trip.get();
      const days = `${plan.days} ${plan.days === 1 ? "day" : "days"}`;
      const next = EXITS[EXITS.indexOf(exit) + 1];
      return m("aside[aria-label=Your trip]", { class: styles.summary }, [
        m("p", [
          m("strong", `${STATIONS[plan.from].name} to ${STATIONS[plan.to].name}`),
          m("span", `${FLEET[plan.car].name}, ${formatDay(plan.day)} at ${formatHour(plan.hour)}, ${days}`),
        ]),
        m(
          "output[aria-label=Total price]",
          pricing ? formatMoney(pricing.quote(plan).total) : "Price unavailable",
        ),
        // The key only exists after booking, so "next" ends at the dates.
        next && next.id !== "key" && m("a", { href: `#${next.id}` }, `Next: ${next.label.toLowerCase()}`),
      ]);
    },
  };
}
