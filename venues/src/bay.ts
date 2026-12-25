import type { Venue } from "@vetro/court";
import {
  BoxGeometry, BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, Mesh,
  MeshBasicMaterial, PlaneGeometry,
} from "three";
import { boxShape, createLot, dice, type Spot } from "./kit.ts";

const SEA = -1.5;
/** The shore bends towards the court at both ends. */
const shore = (x: number, back = 0) => -150 + Math.abs(x) * 0.12 - back;

/** A village by the sea in the evening. The court floats in front of it. */
export const venue: Venue = {
  turf: "blue",
  deck: { pattern: "planks", color: "#a37a5c", gap: "#6d4c38" },
  sun: { color: "#ffe9cf", strength: 2.5, from: [-7, 16, 7] },
  air: { sky: "#dfe9ff", ground: "#b08a78", strength: 1.7 },
  build() {
    const lot = createLot("#f3c3a2", {
      haze: "#f3c3a2", middle: "#99b5dc", top: "#4a73ae", glow: "#ffc48a", sun: [-0.42, 0.045, -0.9],
      clouds: 0.8, cloudLow: "#ffcdb0", cloudHigh: "#f7dcdc",
    });
    const roll = dice(41);
    lot.sea(SEA, "#1b5573", "#267c90", "#ffc995");

    lot.many(new IcosahedronGeometry(1, 2), lot.paint("#54705c", 0.22), 9, (at, i) => {
      const x = -200 + i * 50 + roll(-14, 14);
      at.position.set(x, SEA, shore(x, 40));
      at.scale.set(roll(38, 60), roll(7, 17), 24);
    });
    lot.many(new IcosahedronGeometry(1, 1), lot.paint("#3f6047", 0.22), 70, (at) => {
      const x = roll(-190, 190);
      at.position.set(x, SEA + roll(1, 2.4), shore(x, roll(6, 22)));
      at.scale.set(roll(2.5, 5), roll(2, 3.6), 3);
    });
    lot.many(new ConeGeometry(1, 1, 7), lot.paint("#2f4f3c", 0.22), 46, (at) => {
      const x = roll(-180, 180);
      const tall = roll(6, 11);
      at.position.set(x, SEA + tall / 2, shore(x, roll(0, 14)));
      at.scale.set(1.1, tall, 1.1);
    });
    const houses = Array.from({ length: 52 }, () => {
      const x = roll(-175, 175);
      return { x, z: shore(x, roll(2, 12)), wide: roll(5, 10), tall: roll(3.4, 8.5) };
    });
    lot.many(boxShape(), lot.paint("#ffffff"), houses.length, (at, i) => {
      const { x, z, wide, tall } = houses[i]!;
      at.position.set(x, SEA + tall / 2, z);
      at.scale.set(wide, tall, 5);
      return roll.pick(["#f0ddc6", "#f2c9a0", "#eab39a", "#f3e6cf", "#e8c4b0"]);
    }, 0.2);
    lot.many(new ConeGeometry(0.72, 1, 4).rotateY(Math.PI / 4), lot.paint("#b4553a", 0.18), houses.length, (at, i) => {
      const { x, z, wide, tall } = houses[i]!;
      at.position.set(x, SEA + tall + 0.7, z);
      at.scale.set(wide * 1.08, 1.6, 5.8);
    });
    // The church, and somebody who is already home.
    lot.add(new Mesh(new BoxGeometry(4, 19, 4), lot.paint("#f3e0c8", 0.18)), 34, SEA + 9.5, shore(34, 5));
    lot.add(new Mesh(new ConeGeometry(3.1, 5, 4).rotateY(Math.PI / 4), lot.paint("#b4553a", 0.18)), 34, SEA + 21.5, shore(34, 5));
    const windows = houses.flatMap((house) => [-0.28, 0, 0.28].filter(() => roll() < 0.45).map((side) => ({ ...house, side })));
    lot.many(new PlaneGeometry(0.8, 1), new MeshBasicMaterial({ color: "#ffd98a" }), windows.length, (at, i) => {
      const { x, z, wide, tall, side } = windows[i]!;
      at.position.set(x + side * wide, SEA + tall * 0.6, z + 2.6);
    });

    const sail = new BufferGeometry();
    sail.setAttribute("position", new BufferAttribute(new Float32Array([0, 1, 0, 0, 8.4, 0, 3.4, 1.2, 0, -0.3, 1, 0, -0.3, 7, 0, -2.2, 1, 0]), 3));
    const cloth = new MeshBasicMaterial({ color: "#fff3e4", side: DoubleSide });
    const hull = new CylinderGeometry(0.9, 0.4, 5.6, 6).rotateZ(Math.PI / 2).translate(0, 0.4, 0);
    const navy = lot.paint("#26344f");
    ([[-46, -84, 1], [28, -108, 0.9], [64, -72, 1.1], [-88, -40, 1.2], [92, -14, 1.2], [-70, 60, 1.3], [40, 90, 1.3]] as const).forEach(([x, z, size], i) => {
      const boat = lot.add(new Group(), x, SEA, z);
      boat.add(new Mesh(hull, navy), new Mesh(sail, cloth));
      boat.scale.setScalar(size);
      lot.onMove((time) => {
        boat.position.x = x + Math.sin(time * 0.02 + i) * 9;
        boat.rotation.z = Math.sin(time * 0.7 + i * 2) * 0.03;
      });
    });

    // The platform, with some friends of the players on it.
    lot.add(new Mesh(new BoxGeometry(18, 0.7, 28), lot.paint("#6b4a35")), 0, -0.37, 0);
    const pile = new CylinderGeometry(0.25, 0.25, 3);
    lot.many(pile, lot.paint("#141b2e"), 8, (at, i) => at.position.set(i % 2 ? 7.5 : -7.5, -2, -12 + Math.floor(i / 2) * 8));
    const friends: Spot[] = [-6, -4.6, -1.8, 0.4, 3.2, 4.4, 6].map((x) => [x, 0, -12.6 + roll(-0.5, 0.5)]);
    lot.people(friends, ["#ffffff", "#f0622a", "#2f6f8f", "#e9c46a"]);
    return lot.finish();
  },
};
