import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry,
  InstancedMesh, type Material, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, PlaneGeometry, ShaderMaterial, SphereGeometry, type BufferGeometry as Shape,
} from "three";

const HAZE = "#f3c3a2";
const SEA = -1.5;

const noise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`;
const vertex = /* glsl */ `
  varying vec3 world;
  void main() {
    vec4 place = modelMatrix * vec4(position, 1.0);
    world = place.xyz;
    gl_Position = projectionMatrix * viewMatrix * place;
  }
`;

const sky = /* glsl */ `
  uniform vec3 haze;
  uniform float time;
  varying vec3 world;
  ${noise}
  void main() {
    vec3 way = normalize(world);
    float up = max(0.0, way.y);
    vec3 color = mix(haze, vec3(0.32, 0.47, 0.72), smoothstep(0.0, 0.16, up));
    color = mix(color, vec3(0.07, 0.17, 0.42), smoothstep(0.1, 0.65, up));
    vec3 sun = normalize(vec3(-0.42, 0.045, -0.9));
    float near = max(0.0, dot(way, sun));
    color += vec3(1.0, 0.55, 0.25) * (pow(near, 14.0) * 0.28 + pow(near, 220.0) * 0.5);
    // Long evening clouds, lit from below.
    if (up > 0.01) {
      vec2 at = vec2(atan(way.x, -way.z) * 5.0 + time * 0.004, up * 26.0);
      float cloud = noise(at) * 0.55 + noise(at * 2.3) * 0.3 + noise(at * 5.1) * 0.15;
      cloud = smoothstep(0.52, 0.78, cloud) * smoothstep(0.01, 0.06, up) * smoothstep(0.5, 0.12, up);
      color = mix(color, mix(vec3(1.0, 0.62, 0.45), vec3(0.93, 0.72, 0.72), smoothstep(0.03, 0.2, up)), cloud * 0.8);
    }
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const sea = /* glsl */ `
  uniform vec3 haze;
  uniform float time;
  varying vec3 world;
  ${noise}
  void main() {
    vec3 look = world - cameraPosition;
    float far = length(look);
    look /= far;
    vec2 at = world.xz;
    float wave = noise(at * vec2(0.22, 0.6) + vec2(time * 0.12, time * 0.3)) + noise(at * vec2(0.5, 1.5) - vec2(time * 0.2, 0.0)) * 0.5;
    float calm = smoothstep(260.0, 20.0, far);
    float grazing = pow(1.0 - abs(look.y), 5.0);
    vec3 deep = mix(vec3(0.012, 0.09, 0.17), vec3(0.02, 0.2, 0.28), wave * 0.6 * calm);
    vec3 color = mix(deep, haze * 0.86, clamp(grazing * (0.75 + (wave - 0.75) * 0.5 * calm), 0.0, 1.0));
    float track = pow(max(0.0, dot(normalize(look.xz), normalize(vec2(-0.42, -0.9)))), 90.0);
    color += vec3(1.0, 0.6, 0.3) * track * smoothstep(0.85, 1.25, wave) * 0.6;
    color = mix(color, haze, smoothstep(120.0, 700.0, far) * 0.85);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Always the same coast. */
function dice(seed: number) {
  let state = seed;
  return (low: number, high: number) => {
    state = (state * 16807) % 2147483647;
    return low + (state / 2147483647) * (high - low);
  };
}

/** The place where the court floats: a bay in the evening, with a village on the other side. */
export function createBay() {
  const group = new Group();
  const time = { value: 0 };
  const haze = { value: new Color(HAZE) };
  const shader = (fragmentShader: string, side?: typeof BackSide) =>
    new ShaderMaterial({ uniforms: { time, haze }, vertexShader: vertex, fragmentShader, ...(side && { side, depthWrite: false }) });

  const dome = new Mesh(new SphereGeometry(1100, 32, 20), shader(sky, BackSide));
  dome.renderOrder = -10;
  const water = new Mesh(new PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), shader(sea));
  water.position.y = SEA;
  group.add(dome, water);

  const roll = dice(41);
  const spot = new Object3D();
  /** Many things of one kind. The evening air takes some of their colour. */
  const many = (shape: Shape, color: string, count: number, place: (at: Object3D, i: number) => void) => {
    const paint = new MeshLambertMaterial({ color: new Color(color).lerp(new Color(HAZE), 0.22) });
    const crowd = new InstancedMesh(shape, paint, count);
    for (let i = 0; i < count; i++) {
      spot.rotation.set(0, 0, 0);
      place(spot, i);
      spot.updateMatrix();
      crowd.setMatrixAt(i, spot.matrix);
    }
    crowd.frustumCulled = false;
    group.add(crowd);
  };
  /** Along the shore, which bends towards the court at both ends. */
  const shore = (x: number, back = 0) => -150 + Math.abs(x) * 0.12 - back;

  many(new IcosahedronGeometry(1, 2), "#54705c", 9, (at, i) => {
    const x = -200 + i * 50 + roll(-14, 14);
    at.position.set(x, SEA, shore(x, 40));
    at.scale.set(roll(38, 60), roll(7, 17), 24);
  });
  many(new IcosahedronGeometry(1, 1), "#3f6047", 70, (at) => {
    const x = roll(-190, 190);
    at.position.set(x, SEA + roll(1, 2.4), shore(x, roll(6, 22)));
    at.scale.set(roll(2.5, 5), roll(2, 3.6), 3);
  });
  many(new ConeGeometry(1, 1, 7), "#2f4f3c", 46, (at) => {
    const x = roll(-180, 180);
    const tall = roll(6, 11);
    at.position.set(x, SEA + tall / 2, shore(x, roll(0, 14)));
    at.scale.set(1.1, tall, 1.1);
  });
  const houses = Array.from({ length: 44 }, () => {
    const x = roll(-175, 175);
    return { x, z: shore(x, roll(2, 12)), wide: roll(5, 10), tall: roll(3.4, 7.5) };
  });
  many(new BoxGeometry(1, 1, 1), "#f0ddc6", houses.length, (at, i) => {
    const { x, z, wide, tall } = houses[i]!;
    at.position.set(x, SEA + tall / 2, z);
    at.scale.set(wide, tall, 5);
  });
  many(new ConeGeometry(0.72, 1, 4).rotateY(Math.PI / 4), "#b4553a", houses.length, (at, i) => {
    const { x, z, wide, tall } = houses[i]!;
    at.position.set(x, SEA + tall + 0.7, z);
    at.scale.set(wide * 1.08, 1.6, 5.8);
  });
  // Somebody is already home.
  const windows = houses.flatMap((house) => [-0.28, 0, 0.28].filter(() => roll(0, 1) < 0.45).map((side) => ({ ...house, side })));
  const lit = new InstancedMesh(new PlaneGeometry(0.8, 1), new MeshBasicMaterial({ color: "#ffd98a" }), windows.length);
  windows.forEach(({ x, z, wide, tall, side }, i) => {
    spot.position.set(x + side * wide, SEA + tall * 0.6, z + 2.6);
    spot.scale.set(1, 1, 1);
    spot.updateMatrix();
    lit.setMatrixAt(i, spot.matrix);
  });
  lit.frustumCulled = false;
  group.add(lit);

  const sail = new BufferGeometry();
  sail.setAttribute("position", new BufferAttribute(new Float32Array([0, 1, 0, 0, 8.4, 0, 3.4, 1.2, 0, -0.3, 1, 0, -0.3, 7, 0, -2.2, 1, 0]), 3));
  const cloth = new MeshBasicMaterial({ color: "#fff3e4", side: DoubleSide });
  const wood = new MeshLambertMaterial({ color: "#26344f" });
  const boats = ([[-46, -84, 1], [28, -108, 0.9], [64, -72, 1.1], [-88, -40, 1.2], [92, -14, 1.2]] as const).map(([x, z, size]) => {
    const boat = new Group();
    const hull = new Mesh(new CylinderGeometry(0.9, 0.4, 5.6, 6).rotateZ(Math.PI / 2), wood);
    hull.position.y = 0.4;
    boat.add(hull, new Mesh(sail, cloth));
    boat.position.set(x, SEA, z);
    boat.scale.setScalar(size);
    group.add(boat);
    return { boat, x };
  });

  addPlatform(group);

  return {
    group,
    update(delta: number) {
      time.value += delta;
      for (const [i, { boat, x }] of boats.entries()) {
        boat.position.x = x + Math.sin(time.value * 0.02 + i) * 9;
        boat.rotation.z = Math.sin(time.value * 0.7 + i * 2) * 0.03;
      }
    },
  };
}

/** What the court stands on, and the lamps around it. */
function addPlatform(group: Group) {
  const dark = new MeshLambertMaterial({ color: "#141b2e" });
  const add = (shape: Shape, material: Material, x: number, y: number, z: number) => {
    const part = new Mesh(shape, material);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  add(new BoxGeometry(18, 0.7, 28), new MeshLambertMaterial({ color: "#6b4a35" }), 0, -0.37, 0);
  for (const x of [-7.5, 7.5]) for (const z of [-12, -4, 4, 12]) add(new CylinderGeometry(0.25, 0.25, 3), dark, x, -2, z);

  const light = new MeshBasicMaterial({ color: "#fff6dc" });
  for (const side of [-1, 1]) {
    for (const z of [-7.5, 7.5]) {
      add(new CylinderGeometry(0.05, 0.08, 6.6, 8), dark, side * 6.6, 3.3, z);
      add(new BoxGeometry(1.1, 0.07, 0.07), dark, side * 6.1, 6.6, z);
      const lamp = add(new BoxGeometry(0.34, 0.1, 0.8), dark, side * 5.5, 6.58, z);
      lamp.rotation.z = side * 0.25;
      const glow = add(new BoxGeometry(0.28, 0.03, 0.72), light, side * 5.49, 6.52, z);
      glow.rotation.z = side * 0.25;
    }
  }
}
