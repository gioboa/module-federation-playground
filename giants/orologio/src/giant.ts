import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry } from "three";

export const theme: GiantModule["theme"] = {
  bpm: 120, wave: "square", scale: [2, 4, 5, 7, 9, 10, 13, 14],
  bass: "0.4.0.4.1.5.1.5.", lead: "7..6..5.4..5..6.",
};
