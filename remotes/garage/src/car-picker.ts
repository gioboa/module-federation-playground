import { FLEET, trip, type CarId } from "@casello/trip";
import m from "mithril";
import { outline } from "./outline.ts";
import styles from "./showroom.module.css";

export const carPicker = (chosen: CarId) =>
  m(
    "div",
    { class: styles.cars, role: "radiogroup", "aria-label": "Car" },
    Object.values(FLEET).map(({ id, name, kind, shape }) =>
      m(
        "button[type=button][role=radio]",
        { "aria-checked": String(id === chosen), onclick: () => trip.chooseCar(id) },
        outline(shape),
        m("strong", name),
        " ",
        m("span", kind),
      ),
    ),
  );
