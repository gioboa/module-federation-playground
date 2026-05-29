import type { Mount } from "@casello/trip";
import Alpine from "alpinejs";
import "./booking.css";
import { booking } from "./booking.ts";
import template from "./booking.html?raw";

Alpine.data("booking", booking);

export const mount: Mount = (element) => {
  element.innerHTML = template;
  // Only this subtree belongs to Alpine: the page around it is Mithril's.
  Alpine.initTree(element);
  return () => {
    Alpine.destroyTree(element);
    element.replaceChildren();
  };
};
