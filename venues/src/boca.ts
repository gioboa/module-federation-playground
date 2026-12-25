import type { Venue } from "@vetro/court";
import { BoxGeometry, ConeGeometry, CylinderGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, SphereGeometry } from "three";
import { boxShape, createLot, dice, noise, picture, type Spot } from "./kit.ts";

const GROUND = -0.3;
const WALLS = ["#f2b417", "#1f6fc4", "#d7352b", "#1e9a62", "#ef6c1f", "#7a3fa6", "#18a0b4", "#e8468a"];
const FRAMES = ["#fff1c9", "#f2b417", "#1fb58a", "#1f6fc4", "#d7352b"];

const street = /* glsl */ `
  uniform vec3 haze;
  varying vec3 world;
  ${noise}
  void main() {
    vec2 p = world.xz * 1.5;
    p.x += step(1.0, mod(p.y, 2.0)) * 0.5;
    vec2 cell = fract(p) - 0.5;
    float far = length(world.xz);
    float soft = fwidth(p.x) + fwidth(p.y);
    float stone = 1.0 - smoothstep(0.34 - soft, 0.44 + soft, max(abs(cell.x), abs(cell.y)));
    vec3 color = vec3(0.05, 0.055, 0.1) * (0.6 + 0.7 * hash(floor(p)) * smoothstep(1.2, 0.1, soft) + 0.4) * mix(0.55, 1.0, stone);
    // Warm light from the lamps on wet stones.
    color += vec3(0.75, 0.36, 0.1) * exp(-far * far / 620.0) * (0.24 + 0.28 * noise(world.xz * 0.35)) * mix(0.6, 1.0, stone);
    color = mix(color, haze, smoothstep(70.0, 420.0, far));
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Corrugated iron in two colours, with windows, shutters and balconies. */
function facade(seed: number) {
  const roll = dice(seed);
  const wall = roll.pick(WALLS);
  const upper = roll.pick(WALLS.filter((color) => color !== wall));
  const paint = (glowing: boolean) => picture(384, 512, (pen) => {
    const again = dice(seed * 7);
    const fill = (color: string, x: number, y: number, wide: number, tall: number) => {
      pen.fillStyle = color;
      pen.fillRect(x, y, wide, tall);
    };
    if (glowing) fill("#000000", 0, 0, 384, 512);
    else {
      fill(upper, 0, 0, 384, 250);
      fill(wall, 0, 250, 384, 262);
      for (let x = 0; x < 384; x += 12) {
        fill("rgb(0 0 0 / .2)", x, 0, 4, 512);
        fill("rgb(255 255 255 / .13)", x + 6, 0, 3, 512);
      }
      fill(again.pick(FRAMES), 0, 240, 384, 18);
      fill(again.pick(FRAMES), 0, 0, 384, 14);
    }
    const frame = again.pick(FRAMES);
    const shutter = again.pick(WALLS);
    for (const [y, tall] of [[62, 128], [310, 130]] as const) {
      for (const x of [58, 164, 270]) {
        const lit = again() < 0.62;
        const door = y > 200 && x === 164;
        const height = door ? 202 : tall;
        if (!glowing) {
          fill(frame, x - 8, y - 8, 72, height + 16);
          fill(shutter, x - 26, y, 18, height);
          fill(shutter, x + 64, y, 18, height);
        }
        if (lit) {
          const light = pen.createLinearGradient(0, y, 0, y + height);
          light.addColorStop(0, "#ffe2a0");
          light.addColorStop(1, "#f29a3d");
          pen.fillStyle = light;
          pen.fillRect(x, y, 56, height);
        } else if (!glowing) fill("#1a2140", x, y, 56, height);
        fill(glowing ? "#000000" : frame, x + 26, y, 4, height);
        fill(glowing ? "#000000" : frame, x, y + height * 0.4, 56, 4);
      }
    }
  });
  return { side: wall, material: new MeshLambertMaterial({ map: paint(false), emissiveMap: paint(true), emissive: "#ffffff", emissiveIntensity: 0.95 }) };
}

/** A street of painted houses at night, with lamps on wires. Free after La Boca in Buenos Aires. */
export const venue: Venue = {
  turf: "blue",
  deck: { pattern: "cobbles", color: "#5b5f7a", gap: "#23263c" },
  sun: { color: "#ffe2b8", strength: 2.1, from: [-6, 17, 8] },
  air: { sky: "#8fa0e6", ground: "#c9764a", strength: 1.5 },
  build() {
    const lot = createLot("#2b2350", {
      haze: "#4a3269", middle: "#1f2358", top: "#080c28", glow: "#fff4d8", sun: [0.3, 0.075, -0.95], size: 0.9991, stars: 1,
      clouds: 0.25, cloudLow: "#6a4a80", cloudHigh: "#3a3a72",
    });
    const roll = dice(77);
    lot.ground(street, GROUND);
    lot.add(new Mesh(new BoxGeometry(18, 0.29, 28), lot.paint("#3a3d55")), 0, -0.155, 0);

    const looks = Array.from({ length: 9 }, (_, i) => facade(11 + i * 13));
    const roof = lot.paint("#3a3346");
    const house = (x: number, z: number, turn: number, look: number, wide: number, tall: number) => {
      const { side, material } = looks[look % looks.length]!;
      const plain = lot.paint(side, 0.35);
      const block = lot.add(new Mesh(boxShape(), [plain, plain, roof, roof, material, plain]), x, GROUND + tall / 2, z);
      block.scale.set(wide, tall, 8);
      block.rotation.y = turn;
      const out = (away: number, high: number, sideways = 0): Spot =>
        [x + Math.sin(turn) * away + Math.cos(turn) * sideways, GROUND + high, z + Math.cos(turn) * away - Math.sin(turn) * sideways];
      const brim = lot.add(new Mesh(new BoxGeometry(wide + 0.5, 0.25, 9), roof), ...out(0, tall));
      brim.rotation.y = turn;
      if (look % 3 !== 1) {
        const balcony = lot.add(new Mesh(new BoxGeometry(wide * 0.86, 0.16, 1.3), lot.paint("#2a2436")), ...out(4.6, tall * 0.5));
        balcony.rotation.y = turn;
        lot.many(new BoxGeometry(0.06, 0.95, 0.06), lot.paint("#f2d7a0"), 16, (at, i) => {
          at.position.set(...out(5.2, tall * 0.5 + 0.5, (i / 15 - 0.5) * wide * 0.84));
        });
        const rail = lot.add(new Mesh(new BoxGeometry(wide * 0.86, 0.08, 0.08), lot.paint("#f2d7a0")), ...out(5.2, tall * 0.5 + 1));
        rail.rotation.y = turn;
      }
      return out;
    };
    let count = 0;
    const balconies: Spot[] = [];
    for (let i = 0; i < 7; i++) {
      const tall = roll(7.6, 10.4);
      const out = house(-31 + i * 10.3, -39 + Math.abs(i - 3) * 0.6, 0, count++, 10, tall);
      if ((count - 1) % 3 !== 1) for (const side of [-2.6, 0.5, 2.4]) balconies.push(out(4.7, tall * 0.5 + 0.08, side + roll(-0.5, 0.5)));
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) house(side * 29, -27 + i * 10.3, side * -Math.PI / 2, count++, 10, roll(7.4, 10.2));
    }

    // The town behind: dark towers with lit windows, and the obelisk.
    const windows = picture(64, 128, (pen) => {
      pen.fillStyle = "#191a3a";
      pen.fillRect(0, 0, 64, 128);
      for (let y = 6; y < 124; y += 10) {
        for (let x = 5; x < 60; x += 10) {
          pen.fillStyle = roll() < 0.42 ? roll.pick(["#ffd48a", "#ffe9bd", "#f2a65a"]) : "#24264d";
          pen.fillRect(x, y, 5, 6);
        }
      }
    });
    lot.many(boxShape(), new MeshBasicMaterial({ map: windows }), 80, (at) => {
      const turn = roll(-2.9, 2.9);
      const far = roll(95, 190);
      const tall = roll(16, 48) * (Math.abs(turn + 0.11) < 0.13 ? 0.3 : 0.62);
      at.position.set(Math.sin(turn) * far, GROUND + tall / 2, -Math.cos(turn) * far);
      at.scale.set(roll(9, 17), tall, roll(9, 17));
      at.rotation.y = -turn;
      return "#b9b4e0";
    });
    const stone = new MeshBasicMaterial({ color: "#f6ecd8" });
    lot.add(new Mesh(new CylinderGeometry(1.5, 2.3, 30, 4).rotateY(Math.PI / 4), stone), -17, GROUND + 15, -150);
    lot.add(new Mesh(new ConeGeometry(1.55, 3.4, 4).rotateY(Math.PI / 4), stone), -17, GROUND + 31.7, -150);

    // Wires with lamps around the court, and flags in the colours of the sky.
    const poles: Spot[] = [[-13, 7.4, -17], [13, 7.4, -17], [14, 7.4, 0], [14, 7.4, 17], [-14, 7.4, 17], [-14, 7.4, 0]];
    lot.many(new CylinderGeometry(0.07, 0.1, 7.8, 6), lot.paint("#1a1c30"), poles.length, (at, i) => at.position.set(poles[i]![0], 3.6, poles[i]![2]));
    const bulbs = ["#ffd98f", "#ffb35c", "#fff0c9"];
    poles.forEach((pole, i) => void (i !== 3 && lot.lights(pole, poles[(i + 1) % poles.length]!, 22, 1.3, bulbs)));
    for (const [x, z] of [[-13, -17], [13, -17]] as const) {
      lot.lights([x, 7.4, z], [x * 1.75, 8.6, -34], 14, 0.9, ["#ff7b6b", "#ffd98f", "#7bd8ff"]);
    }
    const flags = lot.many(new PlaneGeometry(0.62, 0.5), lot.paint("#ffffff"), 46, (at, i) => {
      const t = (i + 0.5) / 46;
      at.position.set(-22 + t * 44, 8.6 - Math.sin(t * Math.PI) * 1.6, -33);
      return i % 2 ? "#ffffff" : "#6cb4ee";
    });
    lot.onMove((time) => void (flags.position.y = Math.sin(time * 1.3) * 0.05));

    // Street lamps and tables of a café.
    const lamps: Spot[] = [[-19, 0, -21], [19, 0, -21], [-20, 0, 4], [20, 0, 4]];
    lot.many(new CylinderGeometry(0.07, 0.12, 4.4, 8), lot.paint("#15172a"), lamps.length, (at, i) => at.position.set(lamps[i]![0], GROUND + 2.2, lamps[i]![2]));
    lot.many(new SphereGeometry(0.32, 14, 10), new MeshBasicMaterial({ color: "#ffe6ae" }), lamps.length, (at, i) => at.position.set(lamps[i]![0], GROUND + 4.6, lamps[i]![2]));
    const tables: Spot[] = Array.from({ length: 9 }, (_, i) => [-18 + i * 4.5, GROUND, -29 + (i % 2) * 1.6]);
    lot.many(new CylinderGeometry(0.6, 0.6, 0.06, 14), lot.paint("#ffffff"), tables.length, (at, i) => {
      at.position.set(tables[i]![0], GROUND + 0.78, tables[i]![2]);
      return WALLS[i % WALLS.length];
    });
    lot.many(new CylinderGeometry(0.05, 0.05, 0.78, 6), lot.paint("#15172a"), tables.length, (at, i) => at.position.set(tables[i]![0], GROUND + 0.39, tables[i]![2]));

    const crowd: Spot[] = [
      ...balconies,
      ...tables.flatMap(([x, y, z]): Spot[] => [[x - 1, y, z + 0.2], [x + 1, y, z - 0.2]]),
      ...Array.from({ length: 48 }, (): Spot => [roll(-19, 19), GROUND, roll(-26, -15.6)]),
      ...Array.from({ length: 24 }, (_, i): Spot => [(i % 2 ? 1 : -1) * roll(13.5, 19), GROUND, roll(-14, 12)]),
    ];
    lot.people(crowd, ["#6cb4ee", "#ffffff", "#f2b417", "#1f4fa3", "#d7352b", "#6cb4ee"], 9);
    return lot.finish();
  },
};
