import { trip, type Mount } from "@casello/trip";
import css from "./key.css?raw";
import { h } from "./dom.ts";
import { empty } from "./empty.ts";
import { fob } from "./fob.ts";
import { stub } from "./stub.ts";

export const mount: Mount = (element) => {
  // A shadow root, so the short class names stay in here.
  const root = element.shadowRoot ?? element.attachShadow({ mode: "open" });
  let stop = () => {};

  function render() {
    stop();
    const current = trip.get();
    const view = h("section");
    if (current.ticket) {
      const key = fob(current);
      stop = key.stop;
      view.append(stub(current), key.element);
    } else {
      stop = () => {};
      view.append(empty());
    }
    root.replaceChildren(h("style", {}, css), view);
  }

  render();
  const unsubscribe = trip.subscribe(render);
  return () => {
    unsubscribe();
    stop();
    root.replaceChildren();
  };
};
