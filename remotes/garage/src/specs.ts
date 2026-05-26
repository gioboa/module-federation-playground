import { formatRounded, type Car } from "@casello/trip";
import m from "mithril";
import styles from "./showroom.module.css";

const row = (term: string, value: string | number) => m("div", m("dt", term), m("dd", value));

export const specs = (car: Car) =>
  m("dl", { class: styles.specs }, [
    row("Seats", car.seats),
    row("Bags", car.bags),
    row(car.power, `${car.range} km`),
    row("From", `${formatRounded(car.rate)} a day`),
  ]);
