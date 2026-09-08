import { type Fight, type GiantModule, type Script, TAU, type Weapon } from "@colossi/arena";
import { CapsuleGeometry, CircleGeometry, Group, LatheGeometry, Mesh, ShaderMaterial, SphereGeometry, TorusGeometry, Vector2 } from "three";
import { against, borrow } from "./armoury.ts";

export const theme: GiantModule["theme"] = {
  bpm: 140, wave: "triangle", scale: [1, 4, 5, 8, 11, 13, 16, 17],
  bass: "0.0.4.0.3.0.4.1.", lead: "7.5.6.4.4.6.5.7.",
};

const glassShader = /* glsl */ `
  uniform float uTime, uMood;
  varying vec2 vUv;
  void main() {
    vec2 at = vUv - 0.5;
    // A pond that somebody stirs, and that gets darker with its mood.
    float swirl = length(at) * 9.0 - uTime * (0.8 + uMood) + atan(at.y, at.x) * 2.0;
    float band = step(0.0, sin(swirl + sin(at.x * 9.0 + uTime) * 0.8));
    vec3 color = mix(vec3(0.42, 0.87, 0.95), vec3(0.86, 0.98, 1.0), band);
    color = mix(color, vec3(0.95, 0.3, 0.55), uMood * 0.17 * band);
    float shine = step(0.47, fract((at.x + at.y) * 1.2 + uTime * 0.12)) * step(fract((at.x + at.y) * 1.2 + uTime * 0.12), 0.56);
    gl_FragColor = vec4(mix(color, vec3(1.0), shine), 1.0);
  }`;

export const create: GiantModule["create"] = (paint) => {
  const object = new Group();
  const mirror = new Group();
  mirror.position.y = 2.9;
  const glass = new ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uMood: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: glassShader,
  });
  const pane = new Mesh(new CircleGeometry(1.5, 64), glass);
  pane.scale.y = 1.22;
  pane.position.z = 0.16;
  const back = new Mesh(new SphereGeometry(1.55, 40, 20), paint("#d64a8c"));
  back.scale.set(1, 1.22, 0.1);
  const frame = new Mesh(new TorusGeometry(1.55, 0.2, 18, 64), paint("#ffc93d", { shine: true }));
  frame.scale.y = 1.22;
  mirror.add(back, pane, frame);
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * TAU;
    const pearl = new Mesh(new SphereGeometry(i % 5 ? 0.17 : 0.3, 20, 14), paint(i % 5 ? "#ffffff" : "#d64a8c", { shine: true }));
    pearl.position.set(Math.sin(angle) * 1.78, Math.cos(angle) * 2.15, 0);
    mirror.add(pearl);
  }
  const handle = new Mesh(new CapsuleGeometry(0.24, 1, 8, 20), paint("#ffc93d", { shine: true }));
  handle.position.y = 0.65;
  object.add(mirror, handle);

  // The player's reflection, on the other side of the arena.
  const twin = new Group();
  const shape = [[0, 0], [0.09, 0.08], [0.2, 0.3], [0.5, 0.62], [0.52, 0.74], [0.36, 0.88], [0, 0.96]];
  const body = new Mesh(new LatheGeometry(shape.map(([x, y]) => new Vector2(x, y)), 32), paint("#19b5d8", { glow: 0.25 }));
  const band = new Mesh(new TorusGeometry(0.46, 0.09, 10, 32), paint("#ffffff"));
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.66;
  twin.add(body, band);
  twin.visible = false;
  object.add(twin);

  let fight: Fight | undefined;
  let weapon: Weapon | undefined;
  const place = { x: 0, z: 0 };

  /** Meets the player's reflection, armed with the player's own weapon. */
  function* reflect(now: Fight): Script {
    if (fight !== now) {
      fight = now;
      twin.visible = true;
      void borrow(now.weapon).then((borrowed) => (weapon = borrowed));
    }
    const gun = against(now, () => place);
    for (let volley = 0; volley < 5; volley++) {
      const rounds = Math.max(2, Math.round(0.9 / (weapon?.interval ?? 0.3)));
      for (let i = 0; i < Math.min(rounds, 9); i++) {
        weapon?.fire(gun, i);
        yield Math.max(0.09, weapon?.interval ?? 0.1);
      }
      now.ring(16, { angle: volley * 0.2, speed: 3.7, size: 0.64 });
      yield 0.7;
    }
  }

  /** Bullets that come in pairs, mirrored across the middle. */
  function* symmetry(now: Fight): Script {
    for (let i = 0; i < 46; i++) {
      const lean = Math.sin(i * 0.23) * 1.25;
      for (const side of [-1, 1]) {
        now.shoot({ angle: Math.PI / 2 + side * (lean + 0.35), speed: 5, size: 0.62 });
        now.shoot({ angle: Math.PI / 2 + side * (lean - 1.2), speed: 3.8, size: 0.7, color: "#d6246f" });
      }
      if (i % 12 === 11) weapon?.fire(against(now, () => place), i);
      yield 0.14;
    }
    yield 0.6;
  }

  /** The glass breaks, and every splinter remembers where you were. */
  function* splinters(now: Fight): Script {
    for (let round = 0; round < 4; round++) {
      now.shake(0.4);
      for (let i = 0; i < 26; i++) {
        const angle = now.random() * TAU;
        const far = 4 + now.random() * 5.4;
        const x = Math.cos(angle) * far;
        const z = Math.sin(angle) * far;
        if (Math.hypot(x - now.player.x, z - now.player.z) < 2.4) continue;
        now.shoot({ x, z, angle: now.aim(x, z), speed: 6.2, hold: 0.9 + i * 0.05, size: 0.7 });
      }
      yield 0.6;
      for (let i = 0; i < 8; i++) {
        weapon?.fire(against(now, () => place), i);
        now.ring(6, { angle: i * 0.3, speed: 4.2, size: 0.6, color: "#d6246f" });
        yield 0.3;
      }
      yield 0.8;
    }
  }

  return {
    object,
    radius: 1.6,
    update(dt, time, mood, beat) {
      glass.uniforms.uTime.value = time;
      glass.uniforms.uMood.value = mood;
      mirror.rotation.y = Math.sin(time * 0.9) * 0.35;
      mirror.position.y = 2.9 + Math.sin(beat * Math.PI) * 0.08;
      if (!fight || mood === 0) return;
      const ease = 1 - Math.exp(-dt * 9);
      place.x += (-fight.player.x - place.x) * ease;
      place.z += (-fight.player.z - place.z) * ease;
      twin.position.set(place.x - fight.giant.x, 0, place.z - fight.giant.z);
      band.rotation.z = time * -22;
    },
    attacks: [reflect, symmetry, splinters],
  };
};
