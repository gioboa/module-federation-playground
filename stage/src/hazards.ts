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

  return {
    group,
    beam(from: { x: number; z: number }, color: string, { angle, width = 0.7, warn = 0.8, seconds }: { angle: number | (() => number); width?: number; warn?: number; seconds: number }) {
      const mesh = new Mesh(new PlaneGeometry(LONG, width), material(color, BEAM));
      const now = () => (typeof angle === "function" ? angle() : angle);
      add({
        mesh, warn, ends: warn + seconds,
        move() {
          const turn = now();
          mesh.position.set(from.x + (Math.cos(turn) * LONG) / 2, 0.6, from.z + (Math.sin(turn) * LONG) / 2);
          mesh.rotation.y = -turn;
        },
        hits(x, z, reach) {
          const turn = now();
          const along = (x - from.x) * Math.cos(turn) + (z - from.z) * Math.sin(turn);
          const across = Math.abs((z - from.z) * Math.cos(turn) - (x - from.x) * Math.sin(turn));
          return along > 0 && across < width * 0.42 + reach;
        },
      });
    },
    slam(color: string, { x, z, radius, warn = 0.9 }: { x: number; z: number; radius: number; warn?: number }, onStrike: () => void) {
      const mesh = new Mesh(new PlaneGeometry(radius * 2, radius * 2), material(color, CIRCLE));
      mesh.position.set(x, 0.05, z);
      add({ mesh, warn, ends: warn + 0.16, onStrike, move() {}, hits: (px, pz, reach) => Math.hypot(px - x, pz - z) < radius + reach * 0.5 });
    },
    /** Returns true if something hits a player at this place. */
    step(dt: number, x: number, z: number, reach: number) {
      let hit = false;
      sweep(hazards, (hazard) => {
        hazard.age += dt;
        if (hazard.age >= hazard.ends) {
          remove(hazard);
          return false;
        }
        hazard.move();
        const burning = hazard.age >= hazard.warn;
        const { uWarn, uBurn, uTime } = hazard.mesh.material.uniforms;
        uTime.value = hazard.age;
        uWarn.value = burning ? 0 : clamp(hazard.age / hazard.warn);
        uBurn.value = burning ? clamp(Math.min((hazard.age - hazard.warn) * 14, (hazard.ends - hazard.age) * 9)) : 0;
        if (burning && !hazard.struck) {
          hazard.struck = true;
          hazard.onStrike?.();
        }
        hit ||= burning && hazard.hits(x, z, reach);
        return true;
      });
      return hit;
    },
    clear() {
      hazards.splice(0).forEach(remove);
    },
  };
}
