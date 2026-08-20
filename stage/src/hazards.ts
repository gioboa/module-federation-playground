import { Color, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import { clamp } from "@colossi/arena";
import { sweep } from "./swarm.ts";

interface Hazard {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  age: number;
  warn: number;
  ends: number;
  move(): void;
  hits(x: number, z: number, reach: number): boolean;
  struck: boolean;
  onStrike?: () => void;
}

const LONG = 24;

const vertexShader = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const material = (color: string, fragment: string) =>
  new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    uniforms: { uColor: { value: new Color(color) }, uWarn: { value: 0 }, uBurn: { value: 0 }, uTime: { value: 0 } },
    vertexShader,
    fragmentShader: `uniform vec3 uColor; uniform float uWarn, uBurn, uTime; varying vec2 vUv;\n${fragment}`,
  });

const BEAM = /* glsl */ `
  void main() {
    float across = abs(vUv.y - 0.5) * 2.0;
    float warn = step(across, 0.12) * step(0.35, fract(vUv.x * 26.0 - uTime * 3.0)) * uWarn;
    float wide = uBurn * (0.92 + 0.08 * sin(vUv.x * 60.0 - uTime * 50.0));
    vec3 color = across < wide * 0.55 ? vec3(1.0) : uColor;
    float alpha = max(warn, step(across, wide) * step(0.01, uBurn));
    gl_FragColor = vec4(color, alpha);
  }`;

const CIRCLE = /* glsl */ `
  void main() {
    float far = length(vUv - 0.5) * 2.0;
    if (far > 1.0) discard;
    float fill = step(far, uWarn) * 0.38 + step(0.93, far) * 0.9;
    float stripes = step(0.5, fract((vUv.x + vUv.y) * 9.0 - uTime)) * 0.18;
    gl_FragColor = vec4(mix(uColor, vec3(1.0), uBurn), max(fill + stripes, uBurn) );
  }`;

/** Rays and circles: they announce themselves on the floor before they hurt. */
export function createHazards() {
  const group = new Group();
  const hazards: Hazard[] = [];

  function add(hazard: Omit<Hazard, "age" | "struck">) {
    hazard.mesh.rotation.order = "YXZ";
    hazard.mesh.rotation.x = -Math.PI / 2;
    hazard.mesh.renderOrder = 1;
    group.add(hazard.mesh);
    const complete = { ...hazard, age: 0, struck: false };
    complete.move();
    hazards.push(complete);
  }

  function remove(hazard: Hazard) {
    group.remove(hazard.mesh);
    hazard.mesh.geometry.dispose();
    hazard.mesh.material.dispose();
  }
