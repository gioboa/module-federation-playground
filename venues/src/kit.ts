import type { Built } from "@vetro/court";
import {
  BackSide, BoxGeometry, type BufferGeometry, CanvasTexture, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, Group, IcosahedronGeometry,
  InstancedMesh, type Material, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, RepeatWrapping, ShaderMaterial,
  SphereGeometry, SRGBColorSpace, type Texture, Vector3,
} from "three";

export type Spot = readonly [x: number, y: number, z: number];

/** Dice that always fall the same way, so that a place always looks the same. */
export function dice(seed: number) {
  let state = seed;
  const roll = (low = 0, high = 1) => {
    state = (state * 16807) % 2147483647;
    return low + (state / 2147483647) * (high - low);
  };
  return Object.assign(roll, { pick: <T>(list: readonly T[]) => list[Math.floor(roll(0, list.length))]! });
}

export const noise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`;
export const vertex = /* glsl */ `
  varying vec3 world;
  varying vec2 at;
  void main() {
    vec4 place = modelMatrix * vec4(position, 1.0);
    world = place.xyz;
    at = uv;
    gl_Position = projectionMatrix * viewMatrix * place;
  }
`;

const skyFragment = /* glsl */ `
  uniform vec3 haze, middle, top, glow, cloudLow, cloudHigh, sun;
  uniform float time, shown, clouds, stars, size;
  varying vec3 world;
  ${noise}
  void main() {
    vec3 way = normalize(world - vec3(0.0, cameraPosition.y, 0.0));
    float up = max(0.0, way.y);
    vec3 color = mix(haze, middle, smoothstep(0.0, 0.17, up));
    color = mix(color, top, smoothstep(0.1, 0.65, up));
    float near = max(0.0, dot(way, normalize(sun)));
    color += glow * (pow(near, 14.0) * 0.28 + smoothstep(size, size + 0.0006, near));
    vec2 round = vec2(atan(way.x, -way.z), up);
    if (stars > 0.0) {
      vec2 cell = vec2(round.x * 42.0, asin(up) * 42.0);
      vec2 id = floor(cell);
      float lucky = step(0.8, hash(id));
      vec2 off = fract(cell) - 0.5 - (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.7;
      float blink = 0.7 + 0.3 * sin(time * (1.0 + hash(id) * 2.0) + hash(id + 1.0) * 40.0);
      color += lucky * smoothstep(0.09, 0.02, length(off)) * blink * stars * smoothstep(0.02, 0.2, up) * hash(id + 5.0);
    }
    if (up > 0.01 && clouds > 0.0) {
      vec2 cell = vec2(round.x * 5.0 + time * 0.004, up * 26.0);
      float cloud = noise(cell) * 0.55 + noise(cell * 2.3) * 0.3 + noise(cell * 5.1) * 0.15;
      cloud = smoothstep(0.52, 0.78, cloud) * smoothstep(0.01, 0.06, up) * smoothstep(0.5, 0.12, up);
      color = mix(color, mix(cloudLow, cloudHigh, smoothstep(0.03, 0.2, up)), cloud * clouds);
    }
    gl_FragColor = vec4(color, shown);
    #include <colorspace_fragment>
  }
`;

const seaFragment = /* glsl */ `
  uniform vec3 haze, deep, shallow, glow, sun;
  uniform float time;
  varying vec3 world;
  ${noise}
  void main() {
    vec3 look = world - cameraPosition;
    float far = length(look);
    look /= far;
    vec2 p = world.xz;
    float wave = noise(p * vec2(0.22, 0.6) + vec2(time * 0.12, time * 0.3)) + noise(p * vec2(0.5, 1.5) - vec2(time * 0.2, 0.0)) * 0.5;
    float calm = smoothstep(260.0, 20.0, far);
    float grazing = pow(1.0 - abs(look.y), 5.0);
    vec3 color = mix(mix(deep, shallow, wave * 0.6 * calm), haze * 0.86, clamp(grazing * (0.75 + (wave - 0.75) * 0.5 * calm), 0.0, 1.0));
    float track = pow(max(0.0, dot(normalize(look.xz), normalize(sun.xz))), 90.0);
    color += glow * track * smoothstep(0.85, 1.25, wave) * 0.6;
    color = mix(color, haze, smoothstep(120.0, 700.0, far) * 0.85);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export type SkyColors = {
  haze: string; middle: string; top: string; glow: string; sun: Spot;
  /** The cosine of its radius. */
  size?: number;
  clouds?: number; cloudLow?: string; cloudHigh?: string; stars?: number;
};

export const boxShape = () => new BoxGeometry(1, 1, 1);
const color = (value: string) => ({ value: new Color(value) });

/** A picture for a wall, painted once. */
export function picture(width: number, height: number, paint: (pen: CanvasRenderingContext2D) => void, repeat?: readonly [number, number]) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  paint(canvas.getContext("2d")!);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(...repeat);
  }
  return texture;
}

/** The empty lot where a place is built, with the tools for it. `haze` is what the air does to things far away. */
export function createLot(haze: string, sky: SkyColors) {
  const land = new Group();
  const time = { value: 0 };
  const shown = { value: 1 };
  const fog = new Color(haze);
  const moving: ((time: number, delta: number, cheer: number) => void)[] = [];

  const dome = new Mesh(new SphereGeometry(1100, 32, 20), new ShaderMaterial({
    uniforms: {
      time, shown, haze: color(sky.haze), middle: color(sky.middle), top: color(sky.top), glow: color(sky.glow),
      cloudLow: color(sky.cloudLow ?? "#ffffff"), cloudHigh: color(sky.cloudHigh ?? "#ffffff"),
      sun: { value: new Vector3(...sky.sun) }, clouds: { value: sky.clouds ?? 0 }, stars: { value: sky.stars ?? 0 }, size: { value: sky.size ?? 0.9993 },
    },
    vertexShader: vertex, fragmentShader: skyFragment, side: BackSide, transparent: true, depthWrite: false,
  }));

  const paint = (value: string, far = 0) => new MeshLambertMaterial({ color: new Color(value).lerp(fog, far) });

  const add = <T extends Object3D>(part: T, x = 0, y = 0, z = 0) => {
    part.position.set(x, y, z);
    land.add(part);
    return part;
  };

  const spot = new Object3D();
  /** Many things of one kind. `place` puts each one where it belongs, and may return its colour. */
  function many(shape: BufferGeometry, material: Material, count: number, place: (at: Object3D, i: number) => unknown, far = 0) {
    const crowd = new InstancedMesh(shape, material, count);
    for (let i = 0; i < count; i++) {
      spot.rotation.set(0, 0, 0);
      spot.scale.set(1, 1, 1);
      const own = place(spot, i);
      spot.updateMatrix();
      crowd.setMatrixAt(i, spot.matrix);
      if (typeof own === "string") crowd.setColorAt(i, new Color(own).lerp(fog, far));
    }
    crowd.frustumCulled = false;
    land.add(crowd);
    return crowd;
  }

  /** People who follow the match, and jump after a point. */
  function people(spots: readonly Spot[], clothes: readonly string[], seed = 5, size = 1) {
    const roll = dice(seed);
    const white = () => new MeshLambertMaterial({ color: "#ffffff" });
    const turn = ([x, , z]: Spot) => Math.atan2(-x, -z);
    const each = spots.map(() => ({ beat: roll(0, 6), jump: roll(0.3, 1), pace: roll(5, 9) }));
    const parts = [
      { shape: new CapsuleGeometry(0.2, 0.55, 3, 8).scale(1.1, 1, 0.75), up: 1.05, colors: spots.map(() => roll.pick(clothes)) },
      { shape: new CapsuleGeometry(0.15, 0.5, 3, 6), up: 0.4, colors: spots.map(() => roll.pick(["#26304a", "#4a4f5c", "#6a5a48", "#1c2130"])) },
      { shape: new IcosahedronGeometry(0.15, 2), up: 1.68, colors: spots.map(() => roll.pick(["#e2b08c", "#c98f68", "#8d5a3b", "#5f3b27", "#f0c8a6"])) },
    ].map(({ shape, up, colors }) => {
      const mesh = many(shape, white(), spots.length, (at, i) => {
        at.position.set(spots[i]![0], spots[i]![1] + up * size, spots[i]![2]);
        return colors[i];
      });
      return { mesh, up };
    });
    let still = false;
    moving.push((now, _, cheer) => {
      if (cheer <= 0.01 && still) return;
      still = cheer <= 0.01;
      for (const { mesh, up } of parts) {
        spots.forEach((place, i) => {
          const { beat, jump, pace } = each[i]!;
          const hop = Math.max(0, Math.sin(now * pace + beat)) * 0.45 * jump * cheer;
          spot.position.set(place[0], place[1] + (up + hop) * size, place[2]);
          spot.rotation.set(0, turn(place), 0);
          spot.scale.setScalar(size);
          spot.updateMatrix();
          mesh.setMatrixAt(i, spot.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    });
  }

  function palms(spots: readonly Spot[], leaf = "#3f7a45", far = 0) {
    const roll = dice(17);
    const tall = spots.map(() => roll(6, 9.5));
    many(new CylinderGeometry(0.13, 0.22, 1, 7), paint("#8a6a4c", far), spots.length, (at, i) => {
      const [x, y, z] = spots[i]!;
      at.position.set(x, y + tall[i]! / 2, z);
      at.scale.y = tall[i]!;
    });
    const blade = new ConeGeometry(0.42, 3.4, 4).scale(1, 1, 0.22).translate(0, 1.6, 0);
    many(blade, paint(leaf, far), spots.length * 10, (at, i) => {
      const [x, y, z] = spots[Math.floor(i / 10)]!;
      at.position.set(x, y + tall[Math.floor(i / 10)]!, z);
      at.rotation.set(0, (i % 10) * 0.628 + roll(-0.2, 0.2), -roll(1.35, 2.15), "YXZ");
    });
  }

  /** Lamps on a wire that hangs a little. */
  function lights(from: Spot, to: Spot, count: number, sag: number, colors: readonly string[]) {
    const bulbs = many(new SphereGeometry(0.11, 8, 6), new MeshBasicMaterial({ color: "#ffffff" }), count, (at, i) => {
      const t = (i + 0.5) / count;
      const mix = (axis: 0 | 1 | 2) => from[axis] + (to[axis] - from[axis]) * t;
      at.position.set(mix(0), mix(1) - Math.sin(t * Math.PI) * sag, mix(2));
      return colors[i % colors.length];
    });
    return bulbs;
  }

  return {
    land, time, paint, add, many, people, palms, lights,
    onMove: (move: (time: number, delta: number, cheer: number) => void) => void moving.push(move),
    /** Flat ground up to the horizon. */
    ground(fragmentShader: string, y: number, wide = 1600, uniforms: Record<string, { value: unknown }> = {}) {
      const shape = new PlaneGeometry(wide, wide).rotateX(-Math.PI / 2);
      return add(new Mesh(shape, new ShaderMaterial({ uniforms: { time, haze: color(haze), ...uniforms }, vertexShader: vertex, fragmentShader })), 0, y, 0);
    },
    sea(y: number, deep: string, shallow: string, glow: string) {
      return this.ground(seaFragment, y, 2400, { deep: color(deep), shallow: color(shallow), glow: color(glow), sun: { value: new Vector3(...sky.sun) } });
    },
    finish(): Built {
      let cheering = 0;
      return {
        land,
        air: dome,
        update(delta, visible, cheer) {
          time.value += delta;
          shown.value = visible;
          cheering += (cheer - cheering) * (1 - Math.exp(-delta * 5));
          for (const move of moving) move(time.value, delta, cheering);
        },
        dispose() {
          for (const root of [land, dome]) {
            root.traverse((part) => {
              if (!(part instanceof Mesh)) return;
              part.geometry.dispose();
              for (const material of [part.material].flat() as (Material & { map?: Texture | null })[]) {
                material.map?.dispose();
                material.dispose();
              }
              if (part instanceof InstancedMesh) part.dispose();
            });
          }
        },
      };
    },
  };
}

export type Lot = ReturnType<typeof createLot>;
