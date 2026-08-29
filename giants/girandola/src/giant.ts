import { type Fight, type GiantModule, type Script, TAU } from "@colossi/arena";
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, SphereGeometry } from "three";

export const theme: GiantModule["theme"] = {
  bpm: 132, wave: "square", scale: [0, 2, 4, 7, 9, 12, 14, 16],
  bass: "0.0.3.3.4.4.2.3.", lead: "5.7.6.5.4.2.3.4.",
};

const PAPERS = ["#ff4b33", "#ffb020", "#1fb5a8", "#fff3d6", "#e83e8c", "#3d7bff"];

/** One sail of paper, folded from its edge back to the pin. */
function sail() {
  const geometry = new BufferGeometry();
  const out = 2.35;
  const corner = [out * 0.42, out * 0.98, 0.12];
  const tip = [out, 0.08, 0.1];
  const fold = [out * 0.52, out * 0.3, 0.55];
  const pin = [0, 0, 0.42];
  const back = [0, 0, 0];
  const faces = [back, tip, corner, tip, fold, corner, fold, pin, corner, back, corner, tip, tip, corner, fold, fold, corner, pin];
  geometry.setAttribute("position", new Float32BufferAttribute(faces.flat(), 3));
  geometry.computeVertexNormals();
  return geometry;
}

export const create: GiantModule["create"] = (paint) => {
  const object = new Group();
  const wheel = new Group();
  wheel.position.set(0, 2.75, 0.2);
  PAPERS.forEach((color, i) => {
    const blade = new Mesh(sail(), paint(color));
    blade.rotation.z = (i / PAPERS.length) * TAU;
    wheel.add(blade);
  });
  const face = new Group();
  face.position.set(0, 2.75, 0.75);
  const nose = new Mesh(new SphereGeometry(0.62, 32, 20), paint("#fff3d6"));
  nose.scale.z = 0.5;
  const eyes = [-0.22, 0.22].map((x) => {
    const eye = new Mesh(new SphereGeometry(0.11, 16, 12), paint("#5a1220", { shine: true }));
    eye.position.set(x, 0.08, 0.28);
    return eye;
  });
  face.add(nose, ...eyes);
  for (let i = 0; i < 6; i++) {
    const piece = new Mesh(new CylinderGeometry(0.15, 0.15, 0.46, 16), paint(i % 2 ? "#fff3d6" : "#ff4b33"));
    piece.position.y = 0.25 + i * 0.46;
    object.add(piece);
  }
  const foot = new Mesh(new CylinderGeometry(0.75, 1.05, 0.35, 32), paint("#1fb5a8"));
  foot.position.y = 0.17;
  object.add(wheel, face, foot);

  let speed = 1;
  return {
    object,
    radius: 1.35,
    update(dt, time, mood, beat) {
      const wanted = mood === 0 ? 1.1 : (2 + mood * 2.2) * (Math.floor(time / 7) % 2 ? -1 : 1);
      speed += (wanted - speed) * Math.min(1, dt * 1.5);
      wheel.rotation.z += speed * dt;
      wheel.scale.setScalar(1 + Math.exp(-(beat % 1) * 5) * 0.05);
      object.rotation.z = Math.sin(time * 1.3) * 0.05;
      const blink = Math.sin(time * 1.7) > 0.985 ? 0.1 : mood > 1 ? 0.55 : 1;
      for (const eye of eyes) eye.scale.y = blink;
    },
    attacks: [breeze, gust, storm],
  };
};

/** Arms of a spiral that change their mind. */
function* breeze(fight: Fight): Script {
  for (const way of [1, -1]) {
    for (let i = 0; i < 42; i++) {
      for (let arm = 0; arm < 4; arm++) fight.shoot({ angle: (arm / 4) * TAU + i * 0.145 * way, speed: 4.4, size: 0.62 });
      yield 0.1;
    }
    yield 0.5;
    for (let i = 0; i < 3; i++) {
      for (const side of [-0.3, 0, 0.3]) fight.shoot({ angle: fight.aim() + side, speed: 7, size: 0.8, color: "#ff7a1a" });
      yield 0.32;
    }
  }
}

/** Curved petals while the wheel wanders. */
function* gust(fight: Fight): Script {
  for (const [x, z] of [[-4.5, -3], [4.5, -3], [0, -4.5]] as const) {
    fight.move(x, z, 1.1);
    for (let i = 0; i < 5; i++) {
      fight.ring(14, { angle: i * 0.22, speed: 3.6, turn: i % 2 ? 0.55 : -0.55, size: 0.68 });
      yield 0.34;
    }
    for (let i = 0; i < 9; i++) {
      fight.shoot({ angle: fight.aim() + (i - 4) * 0.11, speed: 9, push: -1.6, size: 0.55, color: "#ff7a1a" });
      yield 0.05;
    }
    yield 0.5;
  }
}

/** Sails fly out, stop, and turn on the player. */
function* storm(fight: Fight): Script {
  fight.shake(0.3);
  for (let i = 0; i < 60; i++) {
    const angle = i * 0.4;
    fight.shoot({ angle, speed: 5.2, turn: 0.35, size: 0.58 });
    fight.shoot({ angle: -angle + 1, speed: 4.2, turn: -0.35, size: 0.58, color: "#ff7a1a" });
    yield 0.075;
  }
  yield 0.3;
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * TAU;
    const x = fight.giant.x + Math.cos(angle) * 3.4;
    const z = fight.giant.z + Math.sin(angle) * 3.4;
    for (const side of [-0.12, 0.12]) fight.shoot({ x, z, angle: fight.aim(x, z) + side, speed: 8.5, hold: 0.75, size: 0.85 });
    yield 0.13;
  }
  yield 0.9;
}
