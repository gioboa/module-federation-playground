import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, SphereGeometry } from "three";

export const theme: GiantModule["theme"] = {
  bpm: 132, wave: "square", scale: [0, 2, 4, 7, 9, 12, 14, 16],
  bass: "0.0.3.3.4.4.2.3.", lead: "5.7.6.5.4.2.3.4.",
};
