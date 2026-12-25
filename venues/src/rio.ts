import type { Venue } from "@vetro/court";
import {
  BoxGeometry, BufferGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, LatheGeometry, Line, LineBasicMaterial, Mesh,
  MeshBasicMaterial, PlaneGeometry, SphereGeometry, Vector2, Vector3,
} from "three";
import { boxShape, createLot, dice, type Spot } from "./kit.ts";

const SEA = -26;
const WALLS = ["#ff7a59", "#ffd23f", "#3fb8af", "#5aa9e6", "#ff9fb2", "#8fd14f", "#f4f1e8", "#c8633f", "#b5573a", "#c8633f", "#a86bd1"];

/** How high the hill is. It climbs behind the court and to the left, and leaves the sea free on the right. */
function hill(x: number, z: number) {
  const back = Math.max(0, -z - 17);
  const left = Math.max(0, -x - 16);
  const open = 1 / (1 + Math.exp((x - 14) / 9));
  return (back * 0.34 + left * 0.36) * open - (1 - open) * Math.min(24, Math.max(0, Math.hypot(x, z) - 17) * 0.9);
}

/** A court on a terrace above the city, between the houses of the hill and the ocean. Free after the favelas of Rio. */
export const venue: Venue = {
  turf: "green",
  deck: { pattern: "tiles", color: "#efe9dc", gap: "#2c3440" },
  sun: { color: "#ffe3b0", strength: 2.9, from: [-10, 15, 7] },
  air: { sky: "#cfeeff", ground: "#c98f5f", strength: 1.75 },
  build() {
    const lot = createLot("#bfe3e6", {
      haze: "#ffe2b5", middle: "#79cfe0", top: "#1f86c9", glow: "#ffe39a", sun: [0.62, 0.2, -0.76], size: 0.9989,
      clouds: 0.75, cloudLow: "#ffd9b0", cloudHigh: "#ffffff",
    });
    const roll = dice(59);
    lot.sea(SEA, "#0f6f8f", "#22a5a8", "#ffe0a0");

    // The slope, one piece of ground that is bent into shape.
    const slope = new PlaneGeometry(260, 260, 90, 90).rotateX(-Math.PI / 2);
    const at = slope.getAttribute("position");
    for (let i = 0; i < at.count; i++) {
      const x = at.getX(i);
      const z = at.getZ(i);
      const near = Math.abs(x) < 15 && Math.abs(z) < 17;
      at.setY(i, near ? -1.4 : hill(x, z) - 1.2 + Math.sin(x * 0.4) * Math.cos(z * 0.37) * 0.8);
    }
    slope.computeVertexNormals();
    lot.add(new Mesh(slope, lot.paint("#5d8a4a", 0.06)));
    lot.add(new Mesh(new BoxGeometry(24, 1.2, 32), lot.paint("#cdb59a")), 0, -0.63, 0);

    // Houses upon houses. Each stands on the hill, and looks at the sea or at the court.
    type House = { x: number; y: number; z: number; wide: number; tall: number; deep: number; color: string };
    const houses: House[] = [];
    for (let row = 0; row < 15; row++) {
      for (let i = 0; i < 30; i++) {
        const x = -86 + i * 3.9 + roll(-0.8, 0.8);
        const z = -20 - row * 4.1 + roll(-0.7, 0.7);
        if (x > 15 + row * 0.6 || roll() < 0.07) continue;
        houses.push({ x, z, y: hill(x, z) - 2, wide: roll(3.3, 4.9), tall: roll(4.6, 8.2), deep: roll(3.4, 4.8), color: roll.pick(WALLS) });
      }
    }
    for (let row = 0; row < 9; row++) {
      for (let i = 0; i < 12; i++) {
        const x = -20 - row * 4.2 + roll(-0.7, 0.7);
        const z = -15 + i * 4.3 + roll(-0.8, 0.8);
        if (roll() < 0.08) continue;
        houses.push({ x, z, y: hill(x, z) - 2, wide: roll(3.4, 4.8), tall: roll(4.6, 7.6), deep: roll(3.4, 4.8), color: roll.pick(WALLS) });
      }
    }
    const far = 0.08;
    lot.many(boxShape(), lot.paint("#ffffff"), houses.length, (at, i) => {
      const { x, y, z, wide, tall, deep, color } = houses[i]!;
      at.position.set(x, y + tall / 2, z);
      at.scale.set(wide, tall, deep);
      return color;
    }, far);
    lot.many(boxShape(), lot.paint("#d9cdbb", far), houses.length, (at, i) => {
      const { x, y, z, wide, tall, deep } = houses[i]!;
      at.position.set(x, y + tall + 0.08, z);
      at.scale.set(wide + 0.3, 0.2, deep + 0.3);
    });
    const openings = houses.flatMap((house) => {
      const list: { x: number; y: number; z: number; turn: number; door: boolean }[] = [];
      for (const side of [-0.26, 0.26]) {
        for (const up of [house.tall - 1.5, house.tall - 4]) {
          if (up < 1.4) continue;
          list.push({ x: house.x + side * house.wide, y: house.y + up, z: house.z + house.deep / 2 + 0.03, turn: 0, door: roll() < 0.2 });
          if (house.x < -14) list.push({ x: house.x + house.wide / 2 + 0.03, y: house.y + up, z: house.z + side * house.deep, turn: Math.PI / 2, door: false });
        }
      }
      return list;
    });
    lot.many(new PlaneGeometry(1.15, 1.3), lot.paint("#f7f3ea", far), openings.length, (at, i) => {
      const { x, y, z, turn } = openings[i]!;
      at.position.set(x, y, z);
      at.rotation.y = turn;
    });
    lot.many(new PlaneGeometry(0.85, 1), lot.paint("#ffffff"), openings.length, (at, i) => {
      const { x, y, z, turn, door } = openings[i]!;
      at.position.set(x + (turn ? 0.03 : 0), y, z + (turn ? 0 : 0.03));
      at.rotation.y = turn;
      return door ? roll.pick(WALLS) : roll() < 0.13 ? "#ffd27a" : "#2d4658";
    });
    // On the roofs: blue water tanks, and washing on a line.
    const roofs = houses.filter(() => roll() < 0.4);
    lot.many(new CylinderGeometry(0.62, 0.5, 0.95, 10), lot.paint("#2f7fd1", far), roofs.length, (at, i) => {
      const { x, y, z, wide, tall } = roofs[i]!;
      at.position.set(x - wide * 0.24, y + tall + 0.65, z - 0.6);
    });
    const washing = houses.filter(() => roll() < 0.22);
    lot.many(new PlaneGeometry(0.5, 0.7), new MeshBasicMaterial({ color: "#ffffff", side: DoubleSide }), washing.length * 4, (at, i) => {
      const { x, y, z, tall } = washing[Math.floor(i / 4)]!;
      at.position.set(x - 0.9 + (i % 4) * 0.62, y + tall + 0.95, z + 1);
      return roll.pick(["#ffffff", "#ff7a59", "#ffd23f", "#5aa9e6", "#ff9fb2"]);
    });
    // Trees wherever the houses leave some room.
    const green: Spot[] = Array.from({ length: 170 }, () => {
      const x = roll(-95, 60);
      const z = roll(-70, 45);
      return [x, hill(x, z) - 0.6, z] as Spot;
    }).filter(([x, , z]) => Math.abs(x) > 19 || Math.abs(z) > 21);
    lot.many(new IcosahedronGeometry(1.7, 1), lot.paint("#ffffff"), green.length, (at, i) => {
      at.position.set(...green[i]!);
      at.scale.setScalar(roll(0.6, 1.4));
      return roll.pick(["#2f7d4a", "#3f9150", "#28703f"]);
    }, 0.05);
    // Bushes and flowers along the terrace.
    const hedge: Spot[] = Array.from({ length: 84 }, (_, i) => {
      const x = (i % 2 ? 1 : -1) * roll(13, 21);
      const z = roll(-14, 26);
      return [x, Math.abs(x) < 15 ? -0.8 : hill(x, z) - 0.9, z];
    });
    lot.many(new IcosahedronGeometry(0.95, 1), lot.paint("#ffffff"), hedge.length, (at, i) => {
      at.position.set(...hedge[i]!);
      at.scale.set(roll(0.8, 1.6), roll(0.7, 1.3), roll(0.8, 1.6));
      return roll.pick(["#2f7d4a", "#3f9150", "#57a84f", "#28703f", "#e0457b", "#ff9f45"]);
    });
    lot.palms([[-15, -0.2, -19], [15, -0.6, -18], [17, -1, -6], [17, -1, 8], [-14.5, -0.2, 19], [15, -0.6, 19]], "#2f8a4a");

    // The bay: the sugar loaf, its little brother, a statue on a peak far away and islands.
    const rock = (points: readonly (readonly [number, number])[], color: string, x: number, z: number, wide = 1) => {
      const shape = new LatheGeometry(points.map(([out, up]) => new Vector2(out, up)), 28);
      const stone = lot.add(new Mesh(shape, lot.paint(color, 0.28)), x, SEA, z);
      stone.scale.x = wide;
    };
    const loaf = [[27, 0], [25, 14], [22, 30], [17.5, 45], [12, 55], [6, 60.5], [0.01, 62]] as const;
    rock(loaf, "#6f6a5e", 118, -330, 1.05);
    rock([[36, 0], [32, 8], [25, 17], [14, 24], [0.01, 26]], "#56734f", 58, -345, 1.3);
    rock([[60, 0], [44, 14], [24, 34], [9, 52], [3, 60], [0.01, 61]], "#5f7f66", 236, -470, 1.3);
    rock([[30, 0], [22, 7], [10, 12], [0.01, 13]], "#4f7a55", 190, -250, 1.4);
    rock([[20, 0], [15, 6], [0.01, 10]], "#4f7a55", 160, -70, 1.5);
    const marble = new MeshBasicMaterial({ color: "#fdf6ea" });
    lot.add(new Mesh(new BoxGeometry(1.6, 8, 1.4), marble), 236, SEA + 65, -470);
    lot.add(new Mesh(new BoxGeometry(8.5, 1.2, 1.2), marble), 236, SEA + 67, -470);
    // A cabin on its way up.
    const low = new Vector3(58, SEA + 27, -338);
    const high = new Vector3(118, SEA + 63, -326);
    lot.add(new Line(new BufferGeometry().setFromPoints([low, high]), new LineBasicMaterial({ color: "#3b4654" })));
    const cabin = lot.add(new Mesh(new BoxGeometry(3, 2, 2), new MeshBasicMaterial({ color: "#ffd23f" })));
    lot.onMove((time) => void cabin.position.lerpVectors(low, high, (Math.sin(time * 0.09) + 1) / 2).setY(cabin.position.y - 1.4));

    // Kites over the hill.
    const paper = new PlaneGeometry(1.5, 1.5).rotateZ(Math.PI / 4);
    for (let i = 0; i < 9; i++) {
      const kite = lot.add(new Group());
      const color = ["#ff4d4d", "#ffd23f", "#3ddc97", "#ffffff", "#ff7a59"][i % 5]!;
      const cloth = new MeshBasicMaterial({ color, side: DoubleSide });
      kite.add(new Mesh(paper, cloth));
      for (let k = 1; k < 6; k++) {
        const bow = new Mesh(new PlaneGeometry(0.34, 0.2), cloth);
        bow.position.set(Math.sin(k) * 0.16, -1.1 - k * 0.5, 0);
        kite.add(bow);
      }
      const home = [roll(-40, 34), roll(9, 19), roll(-62, -34)] as const;
      const beat = roll(0, 6);
      lot.onMove((time) => {
        kite.position.set(home[0] + Math.sin(time * 0.35 + beat) * 4, home[1] + Math.sin(time * 0.7 + beat * 2) * 1.6, home[2]);
        kite.rotation.z = Math.sin(time * 0.9 + beat) * 0.35;
      });
    }
    // The ball of somebody else's game.
    const ball = lot.add(new Mesh(new SphereGeometry(0.16, 12, 8), new MeshBasicMaterial({ color: "#ffffff" })));
    lot.onMove((time) => void ball.position.set(-10.6, Math.abs(Math.sin(time * 2.6)) * 1.5 + 0.1, -14.6));

    const crowd: Spot[] = [
      ...Array.from({ length: 44 }, (): Spot => [roll(-11.4, 11.4), -0.03, roll(-15.6, -14.3)]),
      ...houses.filter(({ z, x }) => z > -46 && x > -40).filter(() => roll() < 0.4).map(({ x, y, z, tall }): Spot => [x + roll(-1, 1), y + tall + 0.15, z + 1]),
    ];
    lot.people(crowd, ["#ffdf1b", "#1f9e4d", "#ffffff", "#ff7a59", "#1f5fbf", "#ffdf1b"], 13);
    return lot.finish();
  },
};
