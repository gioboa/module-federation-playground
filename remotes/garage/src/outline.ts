import type { CarShape } from "@casello/trip";
import m from "mithril";

/** Side view for the picker. All cars share one scale, so sizes compare. */
export function outline({ length: l, belt, roof, wheel, clearance, windscreen, rear }: CarShape) {
  const at = (x: number, y: number) => `${(x * l).toFixed(2)} ${(2.45 - y).toFixed(2)}`;
  const points = [
    at(0, clearance), at(0, belt * 0.75), at(windscreen[0], belt), at(windscreen[1], roof),
    at(rear[0], roof), at(rear[1], belt), at(1, belt), at(1, clearance),
  ];
  return m("svg[viewBox='-0.1 0 5.8 2.5'][aria-hidden=true]", [
    m("path", { d: `M${points.join("L")}Z` }),
    [0.19, 0.81].map((x) => m("circle", { cx: x * l, cy: 2.45 - wheel, r: wheel })),
  ]);
}
