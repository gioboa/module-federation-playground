import type { Trip } from "@casello/trip";
import { h } from "./dom.ts";
import { HOLD_MS, onHold } from "./hold.ts";
import { silhouette } from "./silhouette.ts";

export function fob(trip: Trip) {
  let unlocked = false;
  const status = h("p", { role: "status" }, "Locked");
  const button = h("button", { type: "button", style: `--hold:${HOLD_MS}ms` }, h("span", {}, "Hold to unlock"));
  const element = h("div", { class: "fob" }, silhouette(trip), status, button);
  const stop = onHold(button, () => {
    unlocked = !unlocked;
    element.toggleAttribute("data-unlocked", unlocked);
    status.textContent = unlocked ? "Unlocked. Have a good trip" : "Locked";
    button.firstElementChild!.textContent = unlocked ? "Hold to lock" : "Hold to unlock";
    navigator.vibrate?.(unlocked ? [40, 60, 40] : 60);
  });
  return { element, stop };
}
