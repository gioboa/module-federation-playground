import type { CarShape } from "@passaggio/ride";
import { Shape, Vector2 } from "three";

/** Wheel centres, as fractions of the length. */
export const AXLES = [0.19, 0.81] as const;

/** The body below the windows. */
export function bodyProfile({ length: l, belt, clearance, windscreen, open }: CarShape) {
  const x = (fraction: number) => (fraction - 0.5) * l;
  const shape = new Shape();
  shape.moveTo(x(0.015), clearance + 0.05);
  shape.lineTo(x(0), belt * 0.62);
  shape.quadraticCurveTo(x(0.005), belt * 0.8, x(0.05), belt * 0.84);
  shape.quadraticCurveTo(x(windscreen[0] * 0.6), belt * 0.97, x(windscreen[0]), belt);
  shape.lineTo(x(open ? 0.7 : 0.95), belt);
  shape.quadraticCurveTo(x(0.995), belt * 0.99, x(1), belt * 0.8);
  shape.lineTo(x(0.99), clearance + 0.08);
  shape.lineTo(x(0.97), clearance);
  shape.lineTo(x(0.04), clearance);
  return dense(shape);
}

/** The dark opening over one wheel, cut off at the bottom of the body. */
export function archProfile({ length, wheel, clearance }: CarShape, axle: number) {
  const radius = wheel * 1.14;
  const angle = Math.asin((clearance - wheel) / radius);
  return new Shape().absarc((axle - 0.5) * length, wheel, radius, angle, Math.PI - angle, false);
}

/** The cabin, from the belt line to the roof. */
export function cabinProfile({ length: l, belt, roof, windscreen, rear }: CarShape) {
  const x = (fraction: number) => (fraction - 0.5) * l;
  const base = belt - 0.04;
  const shape = new Shape();
  shape.moveTo(x(windscreen[0]), base);
  shape.lineTo(x(windscreen[1] - 0.012), roof - 0.05);
  shape.quadraticCurveTo(x(windscreen[1]), roof - 0.005, x(windscreen[1] + 0.03), roof);
  shape.lineTo(x(rear[0] - 0.03), roof - 0.01);
  shape.quadraticCurveTo(x(rear[0]), roof - 0.02, x(rear[0] + 0.012), roof - 0.07);
  shape.lineTo(x(rear[1]), base);
  return dense(shape);
}

/** Adds points along long edges, so that they can bend later. */
function dense(shape: Shape) {
  const corners = shape.getPoints(28);
  const points: Vector2[] = [];
  corners.forEach((point, i) => {
    const next = corners[(i + 1) % corners.length];
    const steps = Math.max(1, Math.ceil(point.distanceTo(next) / 0.14));
    for (let step = 0; step < steps; step++) points.push(point.clone().lerp(next, step / steps));
  });
  return new Shape(points);
}
