import { PAINTS, trip } from "@casello/trip";
import m from "mithril";
import styles from "./showroom.module.css";

export const paintPicker = (paint: string) =>
  m(
    "div",
    { class: styles.paints, role: "radiogroup", "aria-label": "Paint" },
    Object.entries(PAINTS).map(([name, value]) =>
      m("button[type=button][role=radio]", {
        "aria-checked": String(value === paint),
        "aria-label": name,
        title: name,
        style: { background: value },
        onclick: () => trip.plan({ paint: value }),
      }),
    ),
  );
