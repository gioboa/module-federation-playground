import { basket } from "@bancarelle/market";
import { loadService } from "./directory.ts";
import { $, el } from "./dom.ts";

/** The till is not loaded until somebody wants to pay. */
export function wireTill() {
  const dialog = $<HTMLDialogElement>("till");
  const body = $("till-body");
  const count = $("count");
  let unmount: (() => void) | undefined;

  const showCount = () => {
    count.textContent = String(basket.count());
    count.classList.remove("bump");
    void count.offsetWidth; // Restarts the animation.
    count.classList.add("bump");
  };
  basket.subscribe(showCount);
  count.textContent = String(basket.count());
