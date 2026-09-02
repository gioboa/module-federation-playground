import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { Group } from "three";
import { tile } from "./tile.ts";

export const theme: GiantModule["theme"] = {
  bpm: 124, wave: "sawtooth", scale: [0, 3, 5, 6, 7, 10, 12, 15],
  bass: "00.0..3.00.0..5.", lead: "6...5.4.3...2.1.",
};

const ROW = 16;

export const create: GiantModule["create"] = (paint) => {
  const object = new Group();
  const body = new Group();
  body.position.y = 0.55;
  const torso = tile(paint, 6, 6, 3.7);
  const arms = [-1, 1].map((side) => {
    const shoulder = new Group();
    shoulder.position.set(side * 1.15, 2.9, 0);
    const arm = tile(paint, 3, 2, 1.7, "#ffffff", "#e02d1b");
    arm.position.y = -1.7;
    shoulder.add(arm);
    return shoulder;
  });
  const feet = [-0.55, 0.55].map((x) => {
    const foot = tile(paint, 1, 1, 0.95, "#ffffff", "#e02d1b");
    foot.rotation.x = -Math.PI / 2;
    foot.position.set(x, 0.12, 0.75);
    return foot;
  });
  body.add(torso, ...arms);
