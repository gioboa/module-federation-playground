import { type Fight, type GiantModule, type Script, TAU, type Weapon } from "@colossi/arena";
import { CapsuleGeometry, CircleGeometry, Group, LatheGeometry, Mesh, ShaderMaterial, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { against, borrow } from "./armoury.ts";

export const theme: GiantModule["theme"] = {
  bpm: 140, wave: "triangle", scale: [1, 4, 5, 8, 11, 13, 16, 17],
  bass: "0.0.4.0.3.0.4.1.", lead: "7.5.6.4.4.6.5.7.",
};
