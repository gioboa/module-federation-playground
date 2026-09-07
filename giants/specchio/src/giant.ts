import { type Fight, type GiantModule, type Script, TAU, type Weapon } from "@colossi/arena";
import { CapsuleGeometry, CircleGeometry, Group, LatheGeometry, Mesh, ShaderMaterial, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { against, borrow } from "./armoury.ts";

export const theme: GiantModule["theme"] = {
  bpm: 140, wave: "triangle", scale: [1, 4, 5, 8, 11, 13, 16, 17],
  bass: "0.0.4.0.3.0.4.1.", lead: "7.5.6.4.4.6.5.7.",
};

const glassShader = /* glsl */ `
  uniform float uTime, uMood;
  varying vec2 vUv;
  void main() {
    vec2 at = vUv - 0.5;
    // A pond that somebody stirs, and that gets darker with its mood.
    float swirl = length(at) * 9.0 - uTime * (0.8 + uMood) + atan(at.y, at.x) * 2.0;
    float band = step(0.0, sin(swirl + sin(at.x * 9.0 + uTime) * 0.8));
    vec3 color = mix(vec3(0.42, 0.87, 0.95), vec3(0.86, 0.98, 1.0), band);
    color = mix(color, vec3(0.95, 0.3, 0.55), uMood * 0.17 * band);
    float shine = step(0.47, fract((at.x + at.y) * 1.2 + uTime * 0.12)) * step(fract((at.x + at.y) * 1.2 + uTime * 0.12), 0.56);
    gl_FragColor = vec4(mix(color, vec3(1.0), shine), 1.0);
  }`;
