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

  async function open() {
    if (!dialog.open) dialog.showModal();
    if (unmount) return;
    const status = el("p", { className: "till-status" }, "Calling the cashier…");
    status.role = "status";
    body.replaceChildren(status);
    try {
      const { mount } = await loadService(import.meta.env.CASSA, "./till");
      // Closed and opened again while loading: the first one to arrive mounts.
      if (unmount || !dialog.open) return;
      const place = el("div");
      body.replaceChildren(place);
      unmount = mount(place);
    } catch (error) {
      console.error(error);
      status.textContent = "The cashier is not there. Your basket is safe.";
      status.after(el("button", { type: "button", className: "retry", onclick: () => void open() }, "Call again"));
    }
  }

  // Disabled in the page until it can do something.
  const opener = $<HTMLButtonElement>("open-till");
  opener.onclick = () => void open();
  opener.disabled = false;
  $("close-till").onclick = () => dialog.close();
  dialog.onclick = (event) => event.target === dialog && dialog.close();
  dialog.onclose = () => {
    unmount?.();
    unmount = undefined;
    body.replaceChildren();
  };
}
