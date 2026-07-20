import type { Mount } from "@bancarelle/market";
import { createRoot } from "react-dom/client";
import styles from "./terra.css?url";
import { Terra } from "./Terra.tsx";

/** Lives in a shadow root, with a stylesheet that no other stall can see. */
export const mount: Mount = (element) => {
  // Closing the shutter for good leaves the shadow root behind, so it is reused.
  const shadow = element.shadowRoot ?? element.attachShadow({ mode: "open" });
  const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: styles });
  const place = document.createElement("div");
  place.style.height = "100%";
  shadow.replaceChildren(link, place);
  const root = createRoot(place);
  root.render(<Terra />);
  return () => {
    root.unmount();
    shadow.replaceChildren();
  };
};
