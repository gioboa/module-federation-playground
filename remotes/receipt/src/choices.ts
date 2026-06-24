import { formatMoney, ride, TIPS, type Trip } from "@passaggio/ride";
import { h } from "./dom.ts";

function choice(label: string, name: string, checked: boolean, choose: () => void) {
  const button = h("button", { type: "button", role: "radio", "aria-checked": String(checked), "aria-label": name }, label);
  button.dataset.choice = name;
  button.addEventListener("click", choose);
  return button;
}

export function stars({ stars }: Trip, driver: string) {
  const buttons = [1, 2, 3, 4, 5].map((value) => {
    const button = choice("★", value === 1 ? "1 star" : `${value} stars`, value === stars, () => ride.rate(value));
    button.toggleAttribute("data-lit", value <= stars);
    return button;
  });
  return h("div", { class: "stars", role: "radiogroup", "aria-label": `Rate ${driver}` }, ...buttons);
}

export function tips({ tip }: Trip) {
  const label = (cents: number) => (cents ? formatMoney(cents).replace(".00", "") : "No tip");
  const buttons = TIPS.map((cents) => choice(label(cents), label(cents), cents === tip, () => ride.tip(cents)));
  return h("div", { class: "tips", role: "radiogroup", "aria-label": "Tip" }, ...buttons);
}
