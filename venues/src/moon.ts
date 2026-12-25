import type { Venue } from "@vetro/court";
import {
  BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  ShaderMaterial, SphereGeometry, TorusGeometry,
} from "three";
import { createLot, dice, noise, type Spot, vertex } from "./kit.ts";

const GROUND = -0.4;

const dust = /* glsl */ `
  uniform vec3 haze;
  varying vec3 world;
  ${noise}
  // Light on the wall of a crater that looks at the sun, shadow on the other.
  float craters(vec2 p, float size) {
    vec2 cell = floor(p / size);
    float light = 0.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
      vec2 id = cell + vec2(x, y);
      if (hash(id) < 0.55) continue;
      vec2 middle = (id + 0.25 + 0.5 * vec2(hash(id + 1.7), hash(id + 9.2))) * size;
      float wide = size * (0.14 + 0.2 * hash(id + 4.4));
      vec2 off = p - middle;
      float far = length(off) / wide;
      float wall = smoothstep(0.55, 0.95, far) * smoothstep(1.35, 1.0, far);
      light += wall * dot(off / max(0.01, length(off)), normalize(vec2(0.7, -0.6))) * (far < 1.0 ? 1.0 : -0.6);
      light -= smoothstep(0.9, 0.3, far) * 0.12;
    }
    return light;
  }
  void main() {
    vec2 p = world.xz;
    float far = length(p);
    float shade = 0.36 + 0.09 * noise(p * 0.5) + 0.05 * noise(p * 3.0) - 0.05 * noise(p * 0.06);
    float court = smoothstep(17.0, 24.0, far);
    shade += (craters(p, 19.0) * 0.2 + craters(p + 40.0, 7.0) * 0.12) * court * smoothstep(420.0, 120.0, far);
    vec3 color = vec3(0.92, 0.93, 1.0) * shade * mix(1.0, 0.55, smoothstep(40.0, 420.0, far));
    // Tracks of a rover that drives in a circle.
    float track = smoothstep(0.22, 0.12, abs(abs(far - 33.0) - 0.75));
    color *= 1.0 - track * 0.3;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const earth = /* glsl */ `
  uniform float time;
  varying vec3 world;
  varying vec2 at;
  varying vec3 facing;
  ${noise}
  float cloudy(vec2 p) { return noise(p) * 0.5 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.2; }
  void main() {
    vec2 p = vec2((at.x + time * 0.0016) * 13.0, (at.y - 0.5) * 7.5);
    float land = smoothstep(0.5, 0.55, cloudy(p + 3.0));
    float cold = smoothstep(2.6, 3.2, abs(p.y) + noise(p * 3.0) * 0.4);
    vec3 color = mix(vec3(0.015, 0.1, 0.36), mix(vec3(0.05, 0.25, 0.08), vec3(0.42, 0.3, 0.13), noise(p * 1.4)), land);
    color = mix(color, vec3(0.9), cold);
    color = mix(color, vec3(1.0), smoothstep(0.5, 0.75, cloudy(p * vec2(1.3, 2.2) + vec2(time * 0.006, 9.0))) * 0.85);
    vec3 normal = normalize(facing);
    float day = smoothstep(-0.12, 0.5, dot(normal, normalize(vec3(-0.75, 0.35, 0.6))));
    float rim = pow(1.0 - max(0.0, dot(normal, normalize(cameraPosition - world))), 2.6);
    color = color * (day * 1.15 + 0.015) + vec3(0.2, 0.5, 1.0) * rim * (day * 0.9 + 0.06);
    // Cities at night.
    color += vec3(1.0, 0.7, 0.3) * land * step(0.8, noise(p * 9.0)) * (1.0 - day) * 0.5;
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Nobody has played here yet. The ball still falls as it does on Earth, or no rally would ever end. */
export const venue: Venue = {
  turf: "blue",
  deck: { pattern: "slabs", color: "#aeb4c6", gap: "#4d5468" },
  sun: { color: "#ffffff", strength: 3.3, from: [-11, 12, 7] },
  air: { sky: "#7c8fd0", ground: "#5f6474", strength: 1.05 },
  build() {
    const lot = createLot("#3a3f52", {
      haze: "#05060d", middle: "#04050c", top: "#010207", glow: "#000000", sun: [0, 1, 0], size: 2, stars: 1.5,
    });
    const roll = dice(97);
    lot.ground(dust, GROUND);
    lot.add(new Mesh(new BoxGeometry(18, 0.38, 28), lot.paint("#7c8296")), 0, -0.2, 0);
    lot.many(new BoxGeometry(0.5, 0.08, 0.12), new MeshBasicMaterial({ color: "#8fe8ff" }), 34, (at, i) => {
      const side = i % 2 ? 1 : -1;
      at.position.set(side * 9.02, -0.12, -13.4 + Math.floor(i / 2) * 1.68);
      at.rotation.y = Math.PI / 2;
    });

    const globe = lot.add(new Mesh(new SphereGeometry(52, 64, 48), new ShaderMaterial({
      uniforms: { time: lot.time },
      vertexShader: vertex.replace("varying vec2 at;", "varying vec2 at;\n  varying vec3 facing;").replace("at = uv;", "at = uv;\n    facing = mat3(modelMatrix) * normal;"),
      fragmentShader: earth,
    })), -112, 26, -560);
    globe.rotation.z = 0.4;

    // Mountains without any wind to round them off.
    lot.many(new IcosahedronGeometry(1, 2), new MeshLambertMaterial({ color: "#9095a6", flatShading: true }), 58, (at, i) => {
      const turn = (i / 58) * Math.PI * 2;
      const far = roll(170, 300);
      at.position.set(Math.sin(turn) * far, GROUND - 4, -Math.cos(turn) * far);
      // Lower in front of the Earth.
      const low = turn > 5.8 && turn < 6.25;
      at.scale.set(roll(24, 58), low ? roll(5, 9) : roll(9, 26), roll(24, 50));
      at.rotation.y = roll(0, 6);
    });
    lot.many(new IcosahedronGeometry(1, 0), lot.paint("#80859a"), 150, (at) => {
      const turn = roll(0, 6.3);
      const far = roll(19, 90);
      const size = roll(0.12, 0.9);
      at.position.set(Math.sin(turn) * far, GROUND + size * 0.2, Math.cos(turn) * far);
      at.rotation.set(roll(0, 3), roll(0, 3), 0);
      at.scale.setScalar(size);
    });

    // The base: domes that glow, joined by tunnels.
    const shell = lot.paint("#eef1f8");
    const domes = [[7, -74, 9], [26, -68, 11], [45, -56, 7.5], [58, -42, 6], [-52, -54, 8.5]] as const;
    domes.forEach(([x, z, size], i) => {
      lot.add(new Mesh(new SphereGeometry(size, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), shell), x, GROUND, z);
      lot.add(new Mesh(new TorusGeometry(size * 1.01, 0.28, 8, 48).rotateX(Math.PI / 2), lot.paint("#f0622a")), x, GROUND + 0.3, z);
      const lit = new MeshBasicMaterial({ color: i % 2 ? "#ffd58a" : "#9fe9ff" });
      const count = Math.round(size * 1.6);
      lot.many(new SphereGeometry(0.72, 14, 10), lit, count, (at, k) => {
        const turn = (k / count) * Math.PI * 2;
        at.position.set(x + Math.sin(turn) * size * 0.9, GROUND + size * 0.38, z + Math.cos(turn) * size * 0.9);
        at.scale.set(1, 1, 1);
      });
      const next = domes[i + 1];
      if (!next || i >= 3) return;
      const long = Math.hypot(next[0] - x, next[1] - z);
      const tunnel = lot.add(new Mesh(new CapsuleGeometry(1.5, long, 4, 14).rotateX(Math.PI / 2), lot.paint("#cfd5e4")), (x + next[0]) / 2, GROUND + 0.7, (z + next[1]) / 2);
      tunnel.rotation.y = Math.atan2(next[0] - x, next[1] - z);
    });
    // A greenhouse, because somebody has to eat.
    const glasshouse = lot.add(new Mesh(new CylinderGeometry(4, 4, 15, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), new MeshLambertMaterial({ color: "#9ff0c8", transparent: true, opacity: 0.4 })), -34, GROUND, -40);
    glasshouse.rotation.y = 0.9;
    lot.many(new IcosahedronGeometry(0.9, 1), new MeshLambertMaterial({ color: "#46b860", emissive: "#1d6b33" }), 12, (at, i) => {
      const t = (i / 11 - 0.5) * 12;
      at.position.set(-34 + Math.sin(0.9) * t + (i % 2 ? 1 : -1), GROUND + 1, -40 + Math.cos(0.9) * t);
    });

    // A rocket, ready to take the losers home.
    const rocket = lot.add(new Group(), -46, GROUND, -104);
    rocket.scale.setScalar(0.62);
    const red = lot.paint("#f0622a");
    const part = (shape: ConstructorParameters<typeof Mesh>[0], paint: MeshLambertMaterial, y: number) => {
      const one = new Mesh(shape, paint);
      one.position.y = y;
      rocket.add(one);
      return one;
    };
    part(new CylinderGeometry(3, 3.4, 22, 24), shell, 14);
    part(new CylinderGeometry(3.06, 3.12, 2, 24), red, 19);
    part(new SphereGeometry(3, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2.7, 1), red, 25);
    part(new ConeGeometry(2.4, 3, 20), lot.paint("#3a3f52"), 2.4);
    for (let i = 0; i < 4; i++) {
      const fin = part(new BoxGeometry(0.35, 7, 3.6), red, 5);
      fin.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
      fin.position.set(Math.sin(fin.rotation.y) * 4, 5, Math.cos(fin.rotation.y) * 4);
    }

    const panels = [-52, -57, -62, -67].flatMap((x) => [-8, 0, 8].map((z): Spot => [x, GROUND + 2.2, z]));
    lot.many(new BoxGeometry(4, 0.12, 6), new MeshLambertMaterial({ color: "#2347a8", emissive: "#0c1c4c" }), panels.length, (at, i) => {
      at.position.set(...panels[i]!);
      at.rotation.z = -0.6;
    });

    const rover = lot.add(new Group());
    const body = new Mesh(new BoxGeometry(2.6, 0.6, 1.7), shell);
    body.position.y = 1;
    const cabin = new Mesh(new SphereGeometry(0.75, 18, 12), new MeshLambertMaterial({ color: "#1c2c50", emissive: "#1b4a6b" }));
    cabin.position.set(0.6, 1.5, 0);
    rover.add(body, cabin);
    for (const x of [-1, 0, 1]) for (const z of [-0.95, 0.95]) {
      const wheel = new Mesh(new CylinderGeometry(0.42, 0.42, 0.34, 14).rotateX(Math.PI / 2), lot.paint("#2a2e3d"));
      wheel.position.set(x, 0.42, z);
      rover.add(wheel);
    }
    lot.onMove((time) => {
      const turn = time * 0.055 + 2.6;
      rover.position.set(Math.cos(turn) * 33, GROUND, Math.sin(turn) * 33);
      rover.rotation.y = -turn - Math.PI / 2;
    });

    // Those who watch wear white, and see the match in their visors.
    const crowd: Spot[] = Array.from({ length: 34 }, () => [roll(-14, 14), GROUND, roll(-19.5, -15.5)] as Spot);
    lot.people(crowd, ["#f4f6fb", "#ffffff", "#e6eaf4", "#f0a27a"], 21, 1.12);
    lot.many(new SphereGeometry(0.27, 16, 12), new MeshLambertMaterial({ color: "#f4c25a", emissive: "#7a4a12" }), crowd.length, (at, i) => {
      at.position.set(crowd[i]![0], GROUND + 1.9, crowd[i]![2]);
    });
    lot.many(new BoxGeometry(0.42, 0.62, 0.24), shell, crowd.length, (at, i) => at.position.set(crowd[i]![0], GROUND + 1.25, crowd[i]![2] - 0.24));
    return lot.finish();
  },
};
