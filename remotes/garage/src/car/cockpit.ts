import type { CarShape } from "@passaggio/ride";
import { BoxGeometry, Group, Mesh, TorusGeometry } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Materials } from "./materials.ts";

/** Windscreen, seats and roll hoops of an open car. */
export function createCockpit(shape: CarShape, materials: Materials) {
  const { length, width, belt, roof, windscreen, rear } = shape;
  const group = new Group();
  const x = (fraction: number) => (fraction - 0.5) * length;
  const run = (windscreen[1] - windscreen[0]) * length;
  const rise = roof - belt;

  const screen = new Mesh(new BoxGeometry(Math.hypot(run, rise), 0.03, width * 0.76), materials.clear);
  screen.position.set(x((windscreen[0] + windscreen[1]) / 2), belt + rise / 2, 0);
  screen.rotation.z = Math.atan2(rise, run);
  group.add(screen);

  const well = new Mesh(new BoxGeometry((rear[1] - windscreen[1]) * length + 0.35, 0.03, width * 0.74), materials.trim);
  well.position.set(x((rear[1] + windscreen[1]) / 2), belt + 0.006, 0);
  group.add(well);

  for (const side of [-1, 1]) {
    const seat = new Mesh(new RoundedBoxGeometry(0.16, 0.42, 0.46, 4, 0.07), materials.leather);
    seat.position.set(x(rear[0]), belt + 0.13, side * width * 0.19);
    seat.rotation.z = -0.22;
    const hoop = new Mesh(new TorusGeometry(0.17, 0.022, 10, 28, Math.PI), materials.rim);
    hoop.position.set(x(rear[1]) + 0.08, belt + 0.12, side * width * 0.19);
    hoop.rotation.y = Math.PI / 2;
    for (const mesh of [seat, hoop]) mesh.castShadow = true;
    group.add(seat, hoop);
  }
  return group;
}
