import "./labels.css";
import { LABELS, type Rally } from "@vetro/court";
import { type Camera, Vector3 } from "three";
import type { Figure } from "./figure.ts";

/** Names over the heads, and the shot that somebody has just played. They are buttons: a click asks for a substitute. */
export function createLabels(host: HTMLElement, pick: (place: number) => void) {
  const layer = Object.assign(document.createElement("div"), { className: "vetro-names" });
  const labels = [0, 1, 2, 3].map((place) => {
    const button = Object.assign(document.createElement("button"), { className: "vetro-name", type: "button" });
    const name = document.createElement("span");
    const shot = Object.assign(document.createElement("span"), { className: "vetro-shot" });
    shot.setAttribute("aria-hidden", "true");
    button.append(name, shot);
    button.addEventListener("click", () => pick(place));
    layer.append(button);
    return { button, name, shot };
  });
  host.append(layer);
  const at = new Vector3();
