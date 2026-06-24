import { describe, driverOf, ride, type Mount } from "@passaggio/ride";
import { stars, tips } from "./choices.ts";
import { h } from "./dom.ts";
import { fare, table, type Quoter } from "./fare.ts";
import css from "./receipt.css?raw";

/** The shell hands over the quote function, so this remote loads nothing itself. */
type MountReceipt = (element: HTMLElement, options?: { quote?: Quoter }) => ReturnType<Mount>;

export const mount: MountReceipt = (element, options = {}) => {
  // A shadow root, so the short class names stay in here.
  const root = element.shadowRoot ?? element.attachShadow({ mode: "open" });

  function render() {
    const current = ride.get();
    if (!current.trip) return root.replaceChildren();
    const driver = driverOf(current.trip);
    const again = h("button", { type: "button", class: "main" }, "New ride");
    again.addEventListener("click", ride.again);
    // Rendering replaces the buttons, so put the focus back where it was.
    const focused = (root.activeElement as HTMLElement | null)?.dataset.choice;
    root.replaceChildren(
      h("style", {}, css),
      h(
        "section",
        {},
        h("h1", {}, "You have arrived"),
        h("p", {}, `${describe(current.pickup)} to ${describe(current.dropoff!)}`),
        h("h2", {}, `How was the ride with ${driver.name}?`),
        stars(current.trip, driver.name),
        tips(current.trip),
        options.quote ? table(fare(current, options.quote), current.trip.tip) : h("p", {}, "The price is not available right now."),
        again,
      ),
    );
    if (focused) root.querySelector<HTMLElement>(`[data-choice="${focused}"]`)?.focus();
  }

  render();
  const unsubscribe = ride.subscribe(render);
  return () => {
    unsubscribe();
    root.replaceChildren();
  };
};
