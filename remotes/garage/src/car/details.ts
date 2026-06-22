import type { CarShape } from "@passaggio/ride";
import { BoxGeometry, Group, Mesh } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Materials } from "./materials.ts";

/** Mirrors, door handles, shut lines and the front intake. */
export function createDetails({ length, width, belt, clearance, windscreen, rear, open }: CarShape, materials: Materials) {
  const group = new Group();
  const x = (fraction: number) => (fraction - 0.5) * length;
  const front = windscreen[0] + 0.03;
  const middle = open ? rear[0] : (windscreen[1] + Math.min(rear[0], 0.72)) / 2 + 0.02;
  for (const side of [-1, 1]) {
    const mirror = new Mesh(new RoundedBoxGeometry(0.13, 0.12, 0.2, 4, 0.05), materials.paint);
    mirror.position.set(x(front + 0.05), belt + 0.09, side * (width / 2 + 0.03));
    mirror.castShadow = true;
    group.add(mirror);
    for (const at of [front + 0.03, middle]) {
      const line = new Mesh(new BoxGeometry(0.012, belt * 0.56, 0.012), materials.trim);
      line.position.set(x(at), clearance + belt * 0.44, side * (width / 2 - 0.002));
      group.add(line);
    }
    const handle = new Mesh(new BoxGeometry(0.17, 0.028, 0.03), materials.rim);
    handle.position.set(x(middle) - 0.16, belt * 0.79, side * (width / 2 - 0.004));
    group.add(handle);
  }
  const intake = new Mesh(new RoundedBoxGeometry(0.1, 0.13, width * 0.5, 4, 0.04), materials.trim);
  intake.position.set(-length / 2 + 0.075, clearance + 0.17, 0);
  group.add(intake);
  return group;
}
