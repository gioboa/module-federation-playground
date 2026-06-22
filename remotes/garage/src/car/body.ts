import type { CarShape } from "@passaggio/ride";
import { BoxGeometry, ExtrudeGeometry, Group, Mesh } from "three";
import { extrude } from "./extrude.ts";
import type { Materials } from "./materials.ts";
import { archProfile, AXLES, bodyProfile } from "./profile.ts";

export function createBody(shape: CarShape, materials: Materials) {
  const { length, width, belt, clearance } = shape;
  const group = new Group();
  const round = (x: number) => 1 - 0.17 * Math.abs((2 * x) / length) ** 5;
  const shell = new Mesh(
    extrude(bodyProfile(shape), width, 0.09, (x, y) => round(x) * (1 - 0.05 * Math.max(0, y / belt - 0.55))),
    materials.paint,
  );
  shell.castShadow = true;
  // Arches are laid over the body instead of cut out, which keeps its edges clean.
  for (const axle of AXLES) {
    const arch = new ExtrudeGeometry(archProfile(shape, axle), {
      depth: width * round((axle - 0.5) * length) + 0.05,
      bevelEnabled: false,
      curveSegments: 40,
    });
    arch.translate(0, 0, -(width * round((axle - 0.5) * length) + 0.05) / 2);
    group.add(new Mesh(arch, materials.trim));
  }
  const sill = new Mesh(new BoxGeometry(length * 0.4, 0.07, width * 0.99), materials.trim);
  sill.position.y = clearance + 0.05;
  group.add(shell, sill);
  return group;
}
