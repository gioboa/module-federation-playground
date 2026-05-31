import { FLEET, type Trip } from "@casello/trip";
import { svg } from "./dom.ts";

/** A side view drawn from the same dimensions as the 3D model. */
export function silhouette({ car, paint }: Trip) {
  const { length: l, belt, roof, wheel, clearance, windscreen, rear } = FLEET[car].shape;
  const at = (x: number, y: number) => `${(x * l * 100).toFixed(0)} ${((2.5 - y) * 100).toFixed(0)}`;
  const body = `M${at(0.01, clearance)}L${at(0, belt * 0.72)}Q${at(0.02, belt * 0.86)} ${at(windscreen[0], belt)}L${at(1, belt)}L${at(1, clearance)}Z`;
  const cabin = `M${at(windscreen[0], belt)}L${at(windscreen[1], roof)}L${at(rear[0], roof)}L${at(rear[1], belt)}Z`;
  const tyre = (x: number) =>
    `<circle cx="${x * l * 100}" cy="${(2.5 - wheel) * 100}" r="${wheel * 100}" fill="#14211b" stroke="#f7c600" stroke-width="5"/>`;
  return svg(
    `-20 0 ${l * 100 + 40} 255`,
    `<path d="${cabin}" fill="#24302b" stroke="${paint}" stroke-width="10" stroke-linejoin="round"/>
     <path d="${body}" fill="${paint}"/>
     <rect class="lamp" x="2" y="${(2.5 - belt * 0.72) * 100}" width="24" height="13" rx="5"/>
     <rect class="lamp tail" x="${l * 100 - 16}" y="${(2.5 - belt * 0.85) * 100}" width="14" height="20" rx="4"/>
     ${tyre(0.19)}${tyre(0.81)}`,
    { class: "car", "aria-hidden": "true" },
  );
}
