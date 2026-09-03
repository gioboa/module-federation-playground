import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { Group } from "three";
import { tile } from "./tile.ts";

export const theme: GiantModule["theme"] = {
  bpm: 124, wave: "sawtooth", scale: [0, 3, 5, 6, 7, 10, 12, 15],
  bass: "00.0..3.00.0..5.", lead: "6...5.4.3...2.1.",
};

const ROW = 16;

export const create: GiantModule["create"] = (paint) => {
  const object = new Group();
  const body = new Group();
  body.position.y = 0.55;
  const torso = tile(paint, 6, 6, 3.7);
  const arms = [-1, 1].map((side) => {
    const shoulder = new Group();
    shoulder.position.set(side * 1.15, 2.9, 0);
    const arm = tile(paint, 3, 2, 1.7, "#ffffff", "#e02d1b");
    arm.position.y = -1.7;
    shoulder.add(arm);
    return shoulder;
  });
  const feet = [-0.55, 0.55].map((x) => {
    const foot = tile(paint, 1, 1, 0.95, "#ffffff", "#e02d1b");
    foot.rotation.x = -Math.PI / 2;
    foot.position.set(x, 0.12, 0.75);
    return foot;
  });
  body.add(torso, ...arms);

  // A row of tiles around it that falls over and gets up, one after the other.
  const row = Array.from({ length: ROW }, (_, i) => {
    const spot = new Group();
    const angle = (i / ROW) * TAU;
    spot.position.set(Math.cos(angle) * 2.5, 0, Math.sin(angle) * 2.5);
    spot.rotation.y = -angle;
    const one = tile(paint, i % 7, (i * 3) % 7, 1, i % 2 ? "#e02d1b" : "#2b2b33");
    spot.add(one);
    object.add(spot);
    return one;
  });
  object.add(body, ...feet);

  return {
    object,
    radius: 1.5,
    update(_dt, time, mood, beat) {
      const pace = 0.5 + mood * 0.25;
      row.forEach((one, i) => {
        const wave = (time * pace - i / ROW + 9) % 1.6;
        one.rotation.x = wave < 0.8 ? Math.sin(Math.min(1, wave / 0.8) * Math.PI) ** 0.7 * 1.25 : 0;
      });
      const step = Math.sin(beat * Math.PI);
      body.rotation.z = step * (0.05 + mood * 0.02);
      body.position.y = 0.55 + Math.abs(step) * 0.12;
      arms.forEach((arm, i) => (arm.rotation.z = (i ? 1 : -1) * (0.25 + mood * 0.28 + step * 0.12)));
    },
    attacks: [rows, stamps, collapse],
  };
};

/** Walls with one missing tile. */
function* rows(fight: Fight): Script {
  for (let wall = 0; wall < 7; wall++) {
    const down = wall % 2 === 0;
    const gap = Math.floor(2 + fight.random() * 11);
    for (let i = 0; i < 16; i++) {
      if (Math.abs(i - gap) <= 1) continue;
      const at = -9.4 + i * 1.25;
      if (down) fight.shoot({ x: at, z: -10.5, angle: Math.PI / 2, speed: 4.8, size: 0.85, hold: 0.5 });
      else fight.shoot({ x: wall % 4 === 1 ? -10.5 : 10.5, z: at, angle: wall % 4 === 1 ? 0 : Math.PI, speed: 4.8, size: 0.85, hold: 0.5 });
    }
    yield 0.65;
    for (const side of [-0.2, 0, 0.2]) fight.shoot({ angle: fight.aim() + side, speed: 6.5, size: 0.6, color: "#2b2b33" });
    yield 0.75;
  }
}

/** A line of tiles falls towards the player. */
function* stamps(fight: Fight): Script {
  for (let chain = 0; chain < 4; chain++) {
    const angle = fight.aim();
    const { x, z } = fight.giant;
    for (let i = 1; i <= 7; i++) {
      fight.slam({ x: x + Math.cos(angle) * i * 1.9, z: z + Math.sin(angle) * i * 1.9, radius: 1.35, warn: 0.75 });
      yield 0.085;
    }
    fight.ring(18, { angle: angle + 0.1, speed: 4.3, size: 0.66 });
    yield 0.55;
    fight.move((fight.random() - 0.5) * 9, -5 + fight.random() * 2.5, 0.8);
    fight.ring(12, { angle, speed: 6, size: 0.55, color: "#2b2b33" });
    yield 0.75;
  }
}

/** Everything at once, in sixes. */
function* collapse(fight: Fight): Script {
  for (let round = 0; round < 5; round++) {
    for (let i = 0; i < 6; i++) {
      const angle = round * 0.5 + (i / 6) * TAU;
      fight.beam({ angle, width: 0.5, warn: 0.8, seconds: 0.35 });
    }
    yield 0.45;
    for (let i = 0; i < 6; i++) {
      for (let row = 0; row < 3; row++) fight.shoot({ angle: round * 0.5 + ((i + 0.5) / 6) * TAU + (row - 1) * 0.16, speed: 5.4, size: 0.62 });
    }
    yield 0.6;
    fight.slam({ x: fight.player.x, z: fight.player.z, radius: 2.3, warn: 0.7 });
    fight.shake(0.2);
    yield 0.75;
  }
}
