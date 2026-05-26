import { FLEET, trip } from "@casello/trip";
import m from "mithril";
import { carPicker } from "./car-picker.ts";
import { paintPicker } from "./paint-picker.ts";
import styles from "./showroom.module.css";
import { specs } from "./specs.ts";
import { Stage } from "./stage.ts";

const Showroom: m.Component = {
  view() {
    const { car, paint, hour } = trip.get();
    const { name, kind } = FLEET[car];
    return m("section", { class: styles.showroom }, [
      m(Stage, { car, paint, hour }),
      m("div", { class: styles.title }, m("h1", name), m("p", kind)),
      specs(FLEET[car]),
      paintPicker(paint),
      carPicker(car),
    ]);
  },
};

export default Showroom;
