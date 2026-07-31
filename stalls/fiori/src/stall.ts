import type { Mount } from "@bancarelle/market";
import { FioriStall } from "./fiori-stall.ts";

// The registry belongs to the page, and this module can be loaded again.
if (!customElements.get("fiori-stall")) customElements.define("fiori-stall", FioriStall);

export const mount: Mount = (element) => {
  const stall = document.createElement("fiori-stall");
  element.append(stall);
  return () => stall.remove();
};
