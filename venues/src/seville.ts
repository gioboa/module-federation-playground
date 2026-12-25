import type { Venue } from "@vetro/court";
import {
  BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, IcosahedronGeometry, Mesh, Path, RingGeometry, Shape, SphereGeometry,
} from "three";
import { boxShape, createLot, dice, noise, type Spot } from "./kit.ts";

const RADIUS = 80;
const SPAN = 3.5;
const COUNT = 78;
const GROUND = -0.35;

/** Sand and brick in rings around the court. */
const square = /* glsl */ `
  uniform vec3 haze;
  varying vec3 world;
  ${noise}
  void main() {
    float far = length(world.xz);
    float turn = atan(world.z, world.x);
    float soft = fwidth(far) * 0.5 + 0.02;
    vec3 sand = vec3(0.68, 0.4, 0.18) * (0.93 + 0.14 * noise(world.xz * 0.7));
    float ring = smoothstep(0.42 + soft, 0.42 - soft, abs(fract(far / 7.0) - 0.5) * 2.0 * 0.5 + 0.2);
    vec3 brick = vec3(0.46, 0.15, 0.075);
    vec3 color = mix(sand, brick, ring * 0.75);
    float rays = smoothstep(0.03, 0.0, abs(fract(turn * 24.0 / 6.28318) - 0.5) * far * 0.02);
    color = mix(color, vec3(0.85, 0.72, 0.5), rays * step(far, 33.0) * 0.6);
    color = mix(color, haze, smoothstep(80.0, 480.0, far));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** One bay of the gallery: a wall with a round arch. */
function arch(wide: number, tall: number, open: number, spring: number) {
  const wall = new Shape();
  wall.moveTo(-wide / 2, 0).lineTo(wide / 2, 0).lineTo(wide / 2, tall).lineTo(-wide / 2, tall).closePath();
  const hole = new Path();
  hole.moveTo(-open / 2, 0.02).lineTo(-open / 2, spring);
  hole.absarc(0, spring, open / 2, Math.PI, 0, true);
  hole.lineTo(open / 2, 0.02).closePath();
  wall.holes.push(hole);
  return new ExtrudeGeometry(wall, { depth: 0.7, bevelEnabled: false, curveSegments: 10 });
}

/** A half-round palace with two towers, a canal and orange trees, at noon. Free after the great square of Seville. */
export const venue: Venue = {
  turf: "clay",
  deck: { pattern: "tiles", color: "#e8d3b0", gap: "#2f6fa8" },
  sun: { color: "#fff1d6", strength: 3, from: [-9, 17, 6] },
  air: { sky: "#d9ecff", ground: "#d9a066", strength: 1.8 },
  build() {
    const lot = createLot("#cfe3ef", {
      haze: "#dcebf0", middle: "#7fb6e6", top: "#2f7ccc", glow: "#fff3cf", sun: [-0.6, 0.75, -0.5], clouds: 0.55,
    });
    const roll = dice(23);
    lot.ground(square, GROUND);
    lot.add(new Mesh(new BoxGeometry(18, 0.34, 28), lot.paint("#d8b98c")), 0, -0.18, 0);

    /** A place on the half circle, `t` from -0.5 to 0.5, looking at the court. */
    const curve = (t: number, radius: number) => {
      const turn = t * SPAN;
      return { x: Math.sin(turn) * radius, z: -Math.cos(turn) * radius, turn: -turn };
    };
    const along = (shape: ConstructorParameters<typeof Mesh>[0], color: string, y: number, radius: number, count = COUNT, far = 0.05) =>
      lot.many(shape!, lot.paint(color, far), count, (at, i) => {
        const { x, z, turn } = curve((i + 0.5) / count - 0.5, radius);
        at.position.set(x, GROUND + y, z);
        at.rotation.y = turn;
      });
    const step = (RADIUS * SPAN) / COUNT + 0.05;
    along(arch(step, 6, 2.2, 3.3), "#c9743f", 0, RADIUS);
    along(new BoxGeometry(step + 0.3, 6, 0.4), "#7a3f26", 3, RADIUS + 4);
    along(new BoxGeometry(step + 0.2, 0.5, 1.6), "#f3e3c3", 6.2, RADIUS);
    along(new BoxGeometry(step + 0.2, 0.55, 0.3), "#3d86bd", 6.75, RADIUS - 0.5);
    along(arch(step, 4.2, 1.7, 2), "#d98a52", 6.9, RADIUS + 1.6);
    along(new BoxGeometry(step + 0.4, 4.2, 0.4), "#8a4b2c", 9, RADIUS + 4.4);
    along(new BoxGeometry(step + 0.4, 0.5, 5), "#f3e3c3", 11.3, RADIUS + 3.4);
    along(new BoxGeometry(step + 0.5, 0.9, 4), "#a8502f", 11.9, RADIUS + 3.8);
    along(new CylinderGeometry(0.17, 0.2, 5.2, 8), "#fff6e4", 2.6, RADIUS - 0.75, COUNT * 2);
    // Painted tiles below every arch.
    along(new BoxGeometry(2, 1.1, 0.3), "#2f77b3", 0.55, RADIUS - 0.9);
    along(new BoxGeometry(1.5, 0.6, 0.34), "#f2c14e", 0.6, RADIUS - 0.92);

    const tower = (t: number, size: number, tall: number) => {
      const { x, z } = curve(t, RADIUS + 2);
      const stack = [[size, tall, "#c9743f"], [size * 1.15, 0.7, "#f3e3c3"], [size * 0.78, tall * 0.28, "#d98a52"], [size * 0.9, 0.5, "#f3e3c3"], [size * 0.5, tall * 0.16, "#c9743f"]] as const;
      let y = GROUND;
      for (const [wide, high, color] of stack) {
        lot.add(new Mesh(new BoxGeometry(wide, high, wide), lot.paint(color, 0.06)), x, y + high / 2, z);
        y += high;
      }
      lot.add(new Mesh(new ConeGeometry(size * 0.36, tall * 0.24, 8), lot.paint("#3d86bd", 0.06)), x, y + tall * 0.12, z);
      for (let level = 0; level < 4; level++) {
        for (const face of [0, 1]) {
          const window = lot.add(new Mesh(new BoxGeometry(1, 2.2, size + 0.1), lot.paint("#5b2f20")), x, GROUND + 4 + level * tall * 0.23, z);
          window.rotation.y = face * (Math.PI / 2);
        }
      }
    };
    for (const t of [-0.5, -0.2, 0.2, 0.5]) tower(t, 7, 22);
    // The pavilion in the middle.
    lot.add(new Mesh(new BoxGeometry(17, 15, 7), lot.paint("#c9743f", 0.05)), 0, GROUND + 7.5, -RADIUS - 2);
    lot.add(new Mesh(new BoxGeometry(18, 0.7, 8), lot.paint("#f3e3c3", 0.05)), 0, GROUND + 15.3, -RADIUS - 2);
    for (const x of [-7.6, 7.6]) lot.add(new Mesh(new BoxGeometry(2.6, 5, 2.6), lot.paint("#d98a52", 0.05)), x, GROUND + 18, -RADIUS);
    for (const x of [-7.6, 7.6]) lot.add(new Mesh(new ConeGeometry(1.7, 3.4, 4).rotateY(Math.PI / 4), lot.paint("#3d86bd", 0.05)), x, GROUND + 22, -RADIUS);
    lot.many(arch(4.6, 9.5, 3, 6.2), lot.paint("#f0d9ae", 0.04), 3, (at, i) => at.position.set((i - 1) * 5, GROUND + 0.1, -RADIUS + 1.6));

    // The canal follows the building, with a bridge every now and then.
    const water = lot.add(new Mesh(new RingGeometry(56, 63, 110, 1, Math.PI / 2 - SPAN / 2, SPAN).rotateX(-Math.PI / 2), lot.paint("#3f9fb0")), 0, GROUND + 0.03, 0);
    lot.onMove((time) => water.material.color.setHSL(0.52, 0.46, 0.44 + Math.sin(time * 0.8) * 0.015));
    const side = new Shape();
    side.moveTo(-4.6, 0).quadraticCurveTo(0, 2.4, 4.6, 0).lineTo(3, 0).quadraticCurveTo(0, 1.3, -3, 0).closePath();
    const hump = new ExtrudeGeometry(side, { depth: 3.4, bevelEnabled: false }).translate(0, 0, -1.7).rotateY(Math.PI / 2);
    for (const t of [-0.33, -0.12, 0.12, 0.33]) {
      const { x, z, turn } = curve(t, 59.5);
      const bridge = lot.add(new Mesh(hump, lot.paint("#e9d2a6")), x, GROUND, z);
      bridge.rotation.y = turn;
      for (const side of [-1.6, 1.6]) {
        const rail = lot.add(new Mesh(new BoxGeometry(0.2, 0.9, 7.6), lot.paint("#3d86bd")), x + Math.cos(turn) * side, GROUND + 1.7, z - Math.sin(turn) * side);
        rail.rotation.y = turn;
      }
    }

    // Orange trees in rows, and more of the town behind the camera.
    const trees: Spot[] = [];
    for (let i = 0; i < 44; i++) {
      const { x, z } = curve(((i % 28) + 0.5) / 28 - 0.5, i < 28 ? 50 : 67);
      trees.push([x, GROUND, z]);
    }
    for (let i = 0; i < 60; i++) {
      const turn = roll(-1.2, 1.2);
      const far = roll(38, 90);
      trees.push([Math.sin(turn) * far, GROUND, Math.cos(turn) * far]);
    }
    lot.many(new CylinderGeometry(0.12, 0.16, 2, 6), lot.paint("#6e4f36"), trees.length, (at, i) => at.position.set(trees[i]![0], GROUND + 1, trees[i]![2]));
    lot.many(new IcosahedronGeometry(1.35, 2), lot.paint("#ffffff"), trees.length, (at, i) => {
      at.position.set(trees[i]![0], GROUND + 2.9, trees[i]![2]);
      at.scale.setScalar(roll(0.85, 1.15));
      return roll.pick(["#3e7d3a", "#4a8a3f", "#357035"]);
    });
    lot.many(new SphereGeometry(0.15, 8, 6), lot.paint("#f58a1f"), trees.length * 9, (at, i) => {
      const [x, , z] = trees[i % trees.length]!;
      const turn = roll(0, 6.3);
      const high = roll(-0.6, 0.8);
      const out = Math.sqrt(1 - high * high) * 1.32;
      at.position.set(x + Math.cos(turn) * out, GROUND + 2.9 + high * 1.32, z + Math.sin(turn) * out);
    });
    lot.palms(([[-40, -26], [40, -26], [-26, -20], [26, -20], [-29, -6], [29, -6], [-28, 14], [28, 14]] as const).map(([x, z]) => [x, GROUND, z]));
    lot.many(boxShape(), lot.paint("#ffffff"), 60, (at) => {
      const turn = roll(-1.35, 1.35);
      const far = roll(110, 180);
      const tall = roll(6, 15);
      at.position.set(Math.sin(turn) * far, GROUND + tall / 2, Math.cos(turn) * far);
      at.scale.set(roll(8, 18), tall, roll(8, 18));
      return roll.pick(["#f7efe0", "#f3dcae", "#e9b98a", "#fbf6ec"]);
    }, 0.3);

    const crowd: Spot[] = Array.from({ length: 96 }, () => {
      const { x, z } = curve(roll(-0.36, 0.36), roll(17, 36));
      return [x, GROUND, z];
    });
    lot.people(crowd, ["#e63946", "#f4d35e", "#ffffff", "#f28482", "#2a9d8f", "#ee964b"]);
    return lot.finish();
  },
};
