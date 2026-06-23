import type { Mount } from "@passaggio/ride";
import Alpine from "alpinejs";
import "./panel.css";
import template from "./panel.html?raw";
import { panel } from "./panel.ts";

Alpine.data("panel", panel);

export const mount: Mount = (element) => {
  element.innerHTML = template;
  // Only this subtree belongs to Alpine: the page around it is Mithril's.
  Alpine.initTree(element);
  return () => {
    Alpine.destroyTree(element);
    element.replaceChildren();
  };
};
