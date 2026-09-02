import type { Paint } from "@colossi/arena";
import { BoxGeometry, CylinderGeometry, Group, Mesh } from "three";

/** Where the pips are for each number, on a face from -1 to 1. */
const PIPS: Record<number, readonly (readonly [number, number])[]> = {
  0: [],
  1: [[0, 0]],
  2: [[-1, 1], [1, -1]],
  3: [[-1, 1], [0, 0], [1, -1]],
  4: [[-1, 1], [1, 1], [-1, -1], [1, -1]],
  5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]],
  6: [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]],
};

/** A tile that stands on its short side, with two numbers in front. */
export function tile(paint: Paint, top: number, bottom: number, high: number, color = "#2b2b33", pipColor = "#ffffff") {
  const group = new Group();
  const wide = high / 2;
  const deep = high * 0.14;
  const block = new Mesh(new BoxGeometry(wide, high, deep), paint(color));
  block.position.y = high / 2;
  const bar = new Mesh(new BoxGeometry(wide * 0.8, high * 0.02, 0.02), paint(pipColor));
  bar.position.set(0, high / 2, deep / 2 + 0.01);
  group.add(block, bar);
  [top, bottom].forEach((number, half) => {
    for (const [x, y] of PIPS[number]) {
      const pip = new Mesh(new CylinderGeometry(high * 0.045, high * 0.045, 0.05, 20), paint(pipColor));
      pip.rotation.x = Math.PI / 2;
      pip.position.set(x * wide * 0.27, high * (half ? 0.25 : 0.75) + y * high * 0.135, deep / 2 + 0.01);
      group.add(pip);
    }
  });
  return group;
}
