import type { CarShape } from "@passaggio/ride";
import { BoxGeometry, CylinderGeometry, Group, Mesh, TorusGeometry } from "three";
import type { Materials } from "./materials.ts";
import { AXLES } from "./profile.ts";

const SPOKES = 5;

function createWheel(radius: number, materials: Materials) {
  const wheel = new Group();
  const tyre = new Mesh(new TorusGeometry(radius * 0.8, radius * 0.2, 18, 48), materials.tyre);
  tyre.scale.z = 1.35;
  tyre.castShadow = true;
  const barrel = new Mesh(new CylinderGeometry(radius * 0.68, radius * 0.68, 0.12, 40), materials.trim);
  barrel.rotation.x = Math.PI / 2;
  const lip = new Mesh(new TorusGeometry(radius * 0.65, 0.018, 10, 48), materials.rim);
  lip.position.z = 0.085;
  const hub = new Mesh(new CylinderGeometry(radius * 0.15, radius * 0.18, 0.05, 24), materials.rim);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.09;
  wheel.add(tyre, barrel, lip, hub);
  for (let i = 0; i < SPOKES; i++) {
    const spoke = new Mesh(new BoxGeometry(radius * 0.17, radius * 0.56, 0.035), materials.rim);
    const angle = (i / SPOKES) * Math.PI * 2;
    spoke.position.set(Math.sin(angle) * radius * 0.37, Math.cos(angle) * radius * 0.37, 0.08);
    spoke.rotation.z = -angle;
    wheel.add(spoke);
  }
  return wheel;
}

export function createWheels({ length, width, wheel: radius }: CarShape, materials: Materials) {
  const group = new Group();
  for (const axle of AXLES) {
    for (const side of [-1, 1]) {
      const wheel = createWheel(radius, materials);
      wheel.position.set((axle - 0.5) * length, radius, side * (width / 2 - 0.05));
      if (side < 0) wheel.rotation.y = Math.PI;
      group.add(wheel);
    }
  }
  return group;
}
