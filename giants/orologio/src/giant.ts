import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, Group, Mesh, SphereGeometry, TorusGeometry } from "three";

export const theme: GiantModule["theme"] = {
  bpm: 120, wave: "square", scale: [2, 4, 5, 7, 9, 10, 13, 14],
  bass: "0.4.0.4.1.5.1.5.", lead: "7..6..5.4..5..6.",
};

export const create: GiantModule["create"] = (paint) => {
  const object = new Group();
  const clock = new Group();
  clock.position.y = 2.35;
  const shell = new Mesh(new CylinderGeometry(1.95, 1.95, 1, 64), paint("#ff7a1a"));
  shell.rotation.x = Math.PI / 2;
  const dial = new Mesh(new CylinderGeometry(1.68, 1.68, 0.06, 64), paint("#fffaf0"));
  dial.rotation.x = Math.PI / 2;
  dial.position.z = 0.51;
  const rim = new Mesh(new TorusGeometry(1.8, 0.14, 16, 64), paint("#ffc93d", { shine: true }));
  rim.position.z = 0.5;
  clock.add(shell, dial, rim);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * TAU;
    const long = i % 3 === 0;
    const mark = new Mesh(new BoxGeometry(long ? 0.14 : 0.08, long ? 0.34 : 0.2, 0.05), paint("#1a1052"));
    mark.position.set(Math.sin(angle) * 1.42, Math.cos(angle) * 1.42, 0.56);
    mark.rotation.z = -angle;
    clock.add(mark);
  }
  const hand = (long: number, wide: number, color: string, z: number) => {
    const pivot = new Group();
    pivot.position.z = z;
    const blade = new Mesh(new BoxGeometry(wide, long, 0.06), paint(color));
    blade.position.y = long / 2 - 0.12;
    pivot.add(blade);
    clock.add(pivot);
    return pivot;
  };
  const hour = hand(0.95, 0.17, "#1a1052", 0.61);
  const minute = hand(1.38, 0.12, "#1a1052", 0.68);
  const second = hand(1.5, 0.05, "#e02d1b", 0.75);
  const cap = new Mesh(new SphereGeometry(0.14, 20, 14), paint("#e02d1b"));
  cap.position.z = 0.78;
  clock.add(cap);

  const bells = [-1, 1].map((side) => {
    const bell = new Mesh(new SphereGeometry(0.72, 32, 16, 0, TAU, 0, Math.PI / 2), paint("#ffc93d", { shine: true }));
    bell.position.set(side * 1.05, 1.72, 0);
    bell.rotation.z = side * -0.5;
    return bell;
  });
  const hammer = new Mesh(new CapsuleGeometry(0.13, 0.5, 6, 16), paint("#1a1052"));
  hammer.position.y = 2.25;
  clock.add(...bells, hammer);
  const feet = [-1, 1].map((side) => {
    const foot = new Mesh(new CapsuleGeometry(0.2, 0.6, 6, 16), paint("#1a1052"));
    foot.position.set(side * 1.15, 0.45, 0);
    foot.rotation.z = side * 0.55;
    return foot;
  });
  object.add(clock, ...feet);

  return {
    object,
    radius: 1.7,
    update(_dt, time, mood, beat) {
      const tick = Math.floor(beat) + Math.min(1, (beat % 1) * 6);
      second.rotation.z = (-tick / 12) * TAU;
      minute.rotation.z = -time * (0.25 + mood * 0.5);
      hour.rotation.z = -time * (0.05 + mood * 0.15);
      const ring = mood === 0 ? 0 : Math.sin(time * 55) * 0.05 * mood;
      hammer.rotation.z = ring * 5;
      clock.rotation.z = ring * 0.45 + Math.sin(beat * Math.PI) * 0.04;
      clock.scale.setScalar(1 + Math.exp(-(beat % 1) * 6) * 0.03);
    },
    attacks: [hours, hands, midnight],
  };
};

/** Twelve strokes, each a little later than the last. */
function* hours(fight: Fight): Script {
  for (let stroke = 0; stroke < 12; stroke++) {
    const start = (stroke / 12) * (TAU / 12) * 5;
    for (let row = 0; row < 3; row++) fight.ring(12, { angle: start + row * 0.07, speed: 4.4 + row * 0.7, size: 0.62 });
    yield 0.5;
    if (stroke % 2) fight.shoot({ angle: fight.aim(), speed: 9, size: 0.95, color: "#e02d1b" });
    yield 0.18;
  }
  yield 0.6;
}

/** Two burning hands sweep the board, with minutes in between. */
function* hands(fight: Fight): Script {
  const way = fight.random() < 0.5 ? 1 : -1;
  const from = fight.time;
  const first = fight.aim() + Math.PI / 2;
  const turn = (speed: number, offset: number) => () => first + offset + Math.max(0, fight.time - from - 1) * speed * way;
  fight.beam({ angle: turn(0.62, 0), width: 0.75, warn: 1, seconds: 6 });
  fight.beam({ angle: turn(0.62, Math.PI), width: 0.75, warn: 1, seconds: 6 });
  yield 1;
  for (let i = 0; i < 15; i++) {
    fight.ring(9, { angle: i * 0.31 * -way, speed: 3.9, size: 0.6 });
    yield 0.4;
  }
  yield 0.8;
}

/** Time stops: bullets hang in the air, then all go at once. */
function* midnight(fight: Fight): Script {
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < 48; i++) {
      const angle = i * 0.42 + round;
      const far = 1.9 + i * 0.13;
      const x = fight.giant.x + Math.cos(angle) * far;
      const z = fight.giant.z + Math.sin(angle) * far;
      if (Math.hypot(x - fight.player.x, z - fight.player.z) > 1.6) {
        fight.shoot({ x, z, angle: angle + (i % 2 ? 1.9 : -1.9), speed: 1.4, push: 2.1, hold: 1.7 - i * 0.03, size: 0.64 });
      }
      yield 0.03;
    }
    yield 0.4;
    for (let i = 0; i < 3; i++) {
      for (const side of [-0.25, 0, 0.25]) fight.shoot({ angle: fight.aim() + side, speed: 7.5, size: 0.8, color: "#e02d1b" });
      yield 0.35;
    }
    fight.beam({ angle: fight.aim(), width: 1.1, warn: 0.8, seconds: 0.5 });
    yield 1.1;
  }
}
