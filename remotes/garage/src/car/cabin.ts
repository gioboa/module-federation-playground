import type { CarShape } from "@passaggio/ride";
import { BoxGeometry, Group, Mesh, Shape } from "three";
import { extrude } from "./extrude.ts";
import type { Materials } from "./materials.ts";
import { cabinProfile } from "./profile.ts";

/** Glass all round under a painted roof. The camper gets painted walls instead. */
export function createCabin(shape: CarShape, materials: Materials) {
  const { length, width, belt, roof, windscreen, rear } = shape;
  const group = new Group();
  const tall = roof > 2;
  const lean = tall ? 0.07 : 0.2;
  const taper = (_: number, y: number) => 1 - lean * Math.max(0, (y - belt) / (roof - belt));
  const wide = width * (tall ? 0.97 : 0.9);
  const x = (fraction: number) => (fraction - 0.5) * length;

  const cabin = new Mesh(
    extrude(cabinProfile(shape), wide, 0.07, taper),
    tall ? materials.paint : materials.glass,
  );
  cabin.castShadow = true;
  group.add(cabin);

  if (tall) {
    const at = belt + (roof - belt) * 0.42;
    for (const [from, to] of [[0.27, 0.42], [0.47, 0.66], [0.71, 0.9]]) {
      const pane = new Mesh(new BoxGeometry((to - from) * length, 0.5, wide * taper(0, at) + 0.02), materials.glass);
      pane.position.set(x((from + to) / 2), at, 0);
      group.add(pane);
    }
    const slope = Math.atan2(roof - belt, (windscreen[1] - windscreen[0]) * length);
    const screen = new Mesh(new BoxGeometry(0.03, (roof - belt) * 0.72, wide * 0.84), materials.glass);
    screen.position.set(x((windscreen[0] + windscreen[1]) / 2) - 0.02, (roof + belt) / 2 - 0.02, 0);
    screen.rotation.z = slope - Math.PI / 2;
    group.add(screen);
    return group;
  }

  const top = new Shape();
  top.moveTo(x(windscreen[1] - 0.004), roof - 0.045);
  top.quadraticCurveTo(x(windscreen[1] + 0.01), roof + 0.012, x(windscreen[1] + 0.05), roof + 0.016);
  top.lineTo(x(rear[0] - 0.04), roof + 0.008);
  top.quadraticCurveTo(x(rear[0]), roof, x(rear[0] + 0.008), roof - 0.055);
  const panel = new Mesh(extrude(top, wide * 1.012, 0.02, taper), materials.paint);
  panel.castShadow = true;
  group.add(panel);

  // Pillar between the front and rear doors.
  const middle = (windscreen[1] + rear[0]) / 2;
  for (const side of [-1, 1]) {
    const pillar = new Mesh(new BoxGeometry(0.07, roof - belt, 0.02), materials.trim);
    pillar.position.set(x(middle), (roof + belt) / 2 - 0.02, side * (wide / 2) * (1 - lean / 2 + 0.008));
    pillar.rotation.x = -side * Math.atan((wide * lean) / 2 / (roof - belt));
    group.add(pillar);
  }
  return group;
}
