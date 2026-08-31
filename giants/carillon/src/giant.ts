import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { ConeGeometry, CylinderGeometry, Group, Mesh, ShaderMaterial, SphereGeometry, TorusGeometry } from "three";
import fragmentShader from "./drum.frag.glsl?raw";
import vertexShader from "./drum.vert.glsl?raw";

export const theme: GiantModule["theme"] = {
  bpm: 112, wave: "triangle", scale: [3, 5, 7, 8, 10, 12, 15, 17],
  bass: "0...4...3...4...", lead: "5.6.7.4.5.3.4.2.",
};

export const create: GiantModule["create"] = (paint) => {
  const object = new Group();
  const stripes = new ShaderMaterial({ uniforms: { uTurn: { value: 0 } }, vertexShader, fragmentShader });
  const drum = new Mesh(new CylinderGeometry(1.45, 1.6, 1.9, 48), stripes);
  drum.position.y = 1.35;
  const gold = () => paint("#ffb829", { shine: true });
  const base = new Mesh(new CylinderGeometry(1.95, 2.1, 0.4, 48), gold());
  base.position.y = 0.2;
  const lid = new Mesh(new CylinderGeometry(1.7, 1.55, 0.25, 48), gold());
  lid.position.y = 2.4;

  const crank = new Group();
  crank.position.set(1.6, 1.4, 0);
  const rod = new Mesh(new CylinderGeometry(0.09, 0.09, 0.7, 12), gold());
  rod.rotation.z = Math.PI / 2;
  rod.position.x = 0.3;
  const wings = [-1, 1].map((side) => {
    const wing = new Mesh(new TorusGeometry(0.3, 0.11, 12, 24), gold());
    wing.rotation.y = Math.PI / 2;
    wing.position.set(0.68, side * 0.3, 0);
    return wing;
  });
  crank.add(rod, ...wings);

  const dancer = new Group();
  dancer.position.y = 2.5;
  const skirt = new Mesh(new ConeGeometry(0.95, 0.5, 32), paint("#ff8fb4"));
  skirt.position.y = 0.95;
  const leg = new Mesh(new CylinderGeometry(0.07, 0.04, 0.8, 12), paint("#ffe3d1"));
  leg.position.y = 0.4;
  const body = new Mesh(new CylinderGeometry(0.2, 0.26, 0.6, 20), paint("#e0246f"));
  body.position.y = 1.4;
  const head = new Mesh(new SphereGeometry(0.34, 24, 18), paint("#ffe3d1"));
  head.position.y = 2;
  const bun = new Mesh(new SphereGeometry(0.17, 16, 12), paint("#073b46"));
  bun.position.y = 2.38;
  const hair = new Mesh(new SphereGeometry(0.36, 24, 12, 0, TAU, 0, 1.25), paint("#073b46"));
  hair.position.set(0, 2.03, -0.04);
  const arms = new Mesh(new TorusGeometry(0.62, 0.06, 10, 32, Math.PI), paint("#ffe3d1"));
  arms.position.y = 1.62;
  dancer.add(skirt, leg, body, head, bun, hair, arms);
  object.add(base, drum, lid, crank, dancer);

  return {
    object,
    radius: 1.75,
    update(dt, time, mood, beat) {
      const pace = 0.7 + mood * 0.55;
      stripes.uniforms.uTurn.value += dt * 0.35 * pace;
      crank.rotation.x += dt * 2.2 * pace;
      dancer.rotation.y += dt * 1.8 * pace;
      dancer.position.y = 2.5 + Math.abs(Math.sin(beat * Math.PI)) * (0.1 + mood * 0.09);
      skirt.scale.set(1 + mood * 0.09, 1, 1 + mood * 0.09);
      object.rotation.y = Math.sin(time * 0.5) * 0.12;
    },
    attacks: [waltz, polka, finale],
  };
};

/** Waits for the next beat, so that the music and the bullets agree. */
function onBeat(fight: Fight, every = 1) {
  return (Math.ceil(fight.beat / every + 0.02) * every - fight.beat) * 0.52;
}

/** A ring on each beat, with a gate to slip through. */
function* waltz(fight: Fight): Script {
  let gate = fight.aim();
  for (let i = 0; i < 12; i++) {
    yield onBeat(fight);
    gate += (fight.random() - 0.5) * 1.5;
    const count = 34;
    for (let k = 0; k < count; k++) {
      const angle = (k / count) * TAU;
      if (Math.cos(angle - gate) < 0.9) fight.shoot({ angle, speed: 3.8, size: 0.66 });
    }
    if (i % 3 === 2) for (const side of [-0.16, 0.16]) fight.shoot({ angle: fight.aim() + side, speed: 7.5, size: 0.9, color: "#ff8a1f" });
  }
  yield 0.8;
}

/** Staves of notes cross the floor from both sides. */
function* polka(fight: Fight): Script {
  for (let bar = 0; bar < 5; bar++) {
    const from = bar % 2 ? 1 : -1;
    for (let line = 0; line < 9; line++) {
      const z = -8 + line * 2 + (bar % 2);
      for (let note = 0; note < 3; note++) {
        fight.shoot({ x: from * (9.6 + note * 1.1), z, angle: from > 0 ? Math.PI : 0, speed: 4.2, hold: 0.7, size: 0.7 });
      }
    }
    for (let i = 0; i < 4; i++) {
      yield onBeat(fight, 0.5) + 0.12;
      fight.shoot({ angle: fight.aim(), speed: 8, size: 0.85, color: "#ff8a1f" });
    }
    yield 0.6;
  }
}

/** Two music rolls that turn against each other, and stamps on the beat. */
function* finale(fight: Fight): Script {
  for (let i = 0; i < 36; i++) {
    fight.ring(7, { angle: i * 0.12, speed: 4.6, size: 0.6 });
    if (i % 2) fight.ring(5, { angle: -i * 0.17, speed: 3.3, size: 0.74, color: "#ff8a1f" });
    if (i % 9 === 8) fight.slam({ x: fight.player.x, z: fight.player.z, radius: 2.1, warn: 0.85 });
    yield 0.24;
  }
  yield 0.9;
}
