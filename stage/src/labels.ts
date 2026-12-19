import "./labels.css";
import { LABELS, type Rally } from "@vetro/court";
import { type Camera, Vector3 } from "three";
import type { Figure } from "./figure.ts";

/** Names over the heads, and the shot that somebody has just played. They are buttons: a click asks for a substitute. */
export function createLabels(host: HTMLElement, pick: (place: number) => void) {
  const layer = Object.assign(document.createElement("div"), { className: "vetro-names" });
  const labels = [0, 1, 2, 3].map((place) => {
    const button = Object.assign(document.createElement("button"), { className: "vetro-name", type: "button" });
    button.dataset.pair = String(place >> 1);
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

  return {
    show(value: boolean) {
      layer.style.visibility = value ? "" : "hidden";
    },
    update(figures: readonly Figure[], rally: Rally, time: number, camera: Camera, width: number, height: number) {
      labels.forEach(({ button, name, shot }, place) => {
        const figure = figures[place]!;
        const who = figure.slot?.card.name ?? "";
        if (name.textContent !== who) {
          name.textContent = who;
          button.setAttribute("aria-label", `Replace ${who}`);
        }
        at.copy(figure.top).project(camera);
        const hidden = at.z > 1 || Math.abs(at.x) > 1.1 || Math.abs(at.y) > 1.1;
        button.style.visibility = hidden ? "hidden" : "";
        button.style.transform = `translate(${((at.x + 1) / 2) * width}px, ${((1 - at.y) / 2) * height}px) translate(-50%, -100%)`;
        const last = rally.contacts.findLast(({ at }) => at <= time);
        const own = last?.place === place && time - last.at < 0.95;
        button.dataset.near = String(last?.next?.place === place || own);
        shot.dataset.on = String(own);
        if (own) {
          const text = `${LABELS[last.shot]} ${Math.round(last.speed)} km/h`;
          if (shot.textContent !== text) shot.textContent = text;
        }
      });
    },
    dispose: () => layer.remove(),
  };
}
