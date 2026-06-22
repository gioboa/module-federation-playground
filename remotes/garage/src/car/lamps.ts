import type { CarShape } from "@passaggio/ride";
import { Group, Mesh, SpotLight } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Materials } from "./materials.ts";

export function createLamps({ length, width, belt }: CarShape, materials: Materials) {
  const group = new Group();
  const beams: SpotLight[] = [];
  for (const side of [-1, 1]) {
    const head = new Mesh(new RoundedBoxGeometry(0.16, 0.12, 0.34, 4, 0.05), materials.head);
    head.position.set(-length / 2 + 0.085, belt * 0.68, side * width * 0.31);
    head.rotation.y = side * 0.2;
    const beam = new SpotLight("#ffe9c0", 0, 14, 0.5, 0.7, 1.4);
    beam.position.set(-length / 2 - 0.05, belt * 0.68, side * width * 0.31);
    beam.target.position.set(-length / 2 - 5, 0, side * width * 0.4);
    beams.push(beam);
    group.add(head, beam, beam.target);
  }
  // One bar across the back.
  const tail = new Mesh(new RoundedBoxGeometry(0.08, 0.07, width * 0.74, 4, 0.03), materials.tail);
  tail.position.set(length / 2 - 0.045, belt * 0.8, 0);
  const plate = new Mesh(new RoundedBoxGeometry(0.03, 0.12, 0.5, 2, 0.01), materials.head.clone());
  plate.material.emissiveIntensity = 0;
  plate.position.set(length / 2 - 0.005, belt * 0.58, 0);
  group.add(tail, plate);

  return {
    group,
    /** 0 by day, 1 at night. */
    setNight(night: number) {
      materials.head.emissiveIntensity = 0.3 + night * 3.5;
      materials.tail.emissiveIntensity = 0.3 + night * 2;
      for (const beam of beams) beam.intensity = night * 42;
    },
  };
}
