import { h } from "./dom.ts";

export const empty = () =>
  h(
    "div",
    { class: "empty" },
    h("h1", {}, "No ticket yet"),
    h("p", {}, "Your key appears here once you have booked. Changing a booked trip cancels its ticket."),
    h("a", { href: "#dates" }, "Choose your dates"),
  );
