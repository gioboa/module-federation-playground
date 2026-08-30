import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { ConeGeometry, CylinderGeometry, Group, Mesh, ShaderMaterial, SphereGeometry, TorusGeometry } from "three";
import fragmentShader from "./drum.frag.glsl?raw";
import vertexShader from "./drum.vert.glsl?raw";

export const theme: GiantModule["theme"] = {
  bpm: 112, wave: "triangle", scale: [3, 5, 7, 8, 10, 12, 15, 17],
  bass: "0...4...3...4...", lead: "5.6.7.4.5.3.4.2.",
};
