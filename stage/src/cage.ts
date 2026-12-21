import { type Touch } from "@vetro/court";
import {
  AdditiveBlending, BoxGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, ShaderMaterial, Vector4,
} from "three";
import { printSign } from "./print.ts";

const HITS = 4;

const vertex = /* glsl */ `
  varying vec3 world;
  varying vec2 local;
  varying vec3 normalWay;
  void main() {
    vec4 place = modelMatrix * vec4(position, 1.0);
    world = place.xyz;
    local = uv;
    normalWay = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * place;
  }
`;

const glass = /* glsl */ `
  uniform vec4 hits[${HITS}]; // where, and how long ago
  uniform float shown;
  varying vec3 world;
  varying vec2 local;
  varying vec3 normalWay;
  void main() {
    // Whatever stands between the camera and the match steps back.
    float away = (0.1 + 0.9 * smoothstep(8.0, 19.0, distance(world, cameraPosition)));
    vec3 look = normalize(world - cameraPosition);
    float grazing = 1.0 - abs(dot(look, normalWay));
    vec3 mirrored = reflect(look, normalWay);
    // A few long lamps, seen in the glass.
    float lamps = smoothstep(0.86, 1.0, sin(mirrored.x * 7.0 + mirrored.y * 5.0 + mirrored.z * 3.0));
    float light = 0.035 + 0.2 * pow(grazing, 4.0) + lamps * 0.05;
    vec2 edge = min(local, 1.0 - local) / fwidth(local);
    light += (1.0 - smoothstep(0.6, 1.8, min(edge.x, edge.y))) * 0.3;
    for (int i = 0; i < ${HITS}; i++) {
      float age = hits[i].w;
      if (age < 0.0 || age > 1.2) continue;
      float far = distance(world, hits[i].xyz);
      float front = age * 5.5;
      float rings = sin((far - front) * 16.0) * 0.5 + 0.5;
      light += rings * smoothstep(1.3, 0.0, abs(far - front)) * pow(1.0 - age / 1.2, 2.0) * 0.6;
      light += smoothstep(0.35, 0.0, far) * pow(1.0 - age / 1.2, 3.0);
    }
    float rise = smoothstep(0.0, 0.08, shown * 1.1 - local.y);
    gl_FragColor = vec4(vec3(light * rise * away), 1.0);
  }
`;

const wire = /* glsl */ `
  uniform float cell;
  uniform float strength;
  uniform float shown;
  uniform vec2 size;
  varying vec2 local;
  varying vec3 world;
  void main() {
    vec2 at = local * size / cell;
    vec2 soft = fwidth(at);
    vec2 off = abs(fract(at - 0.5) - 0.5);
    vec2 line = 1.0 - smoothstep(vec2(0.04), vec2(0.04) + soft, off);
    float drawn = max(line.x, line.y);
    // Too far away to see single wires: a veil instead of a flicker.
    float veil = mix(drawn, 0.22, smoothstep(0.25, 0.8, max(soft.x, soft.y)));
    float rise = smoothstep(0.0, 0.08, shown * 1.1 - local.y);
    gl_FragColor = vec4(vec3(0.025, 0.04, 0.085), veil * strength * rise * (0.1 + 0.9 * smoothstep(8.0, 19.0, distance(world, cameraPosition))));
    #include <colorspace_fragment>
  }
`;

/** Glass, mesh, posts and the net. The glass shows where the ball has hit it. */
export function createCage() {
  const group = new Group();
  const shown = { value: 1 };
  const hits = { value: Array.from({ length: HITS }, () => new Vector4(0, 0, 0, -1)) };
  const pane = new ShaderMaterial({
    uniforms: { hits, shown }, vertexShader: vertex, fragmentShader: glass,
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
  });
  const mesh = (width: number, height: number, cell: number, strength: number) =>
    new ShaderMaterial({
      uniforms: { cell: { value: cell }, strength: { value: strength }, size: { value: [width, height] }, shown },
      vertexShader: vertex, fragmentShader: wire, transparent: true, depthWrite: false, side: DoubleSide,
    });

  /** A panel that stands on `bottom`. With `side` it runs along z, else along x. */
  const panel = (width: number, height: number, x: number, bottom: number, z: number, side: boolean, material: ShaderMaterial) => {
    const part = new Mesh(new PlaneGeometry(width, height), material);
    part.position.set(x, bottom + height / 2, z);
    if (side) part.rotation.y = Math.PI / 2;
    group.add(part);
  };
  const steel = new MeshLambertMaterial({ color: "#1a233b" });
  const post = (x: number, z: number, height: number, thick = 0.05) => {
    const part = new Mesh(new BoxGeometry(thick, height, thick), steel);
    part.position.set(x, height / 2, z);
    group.add(part);
    posts.push(part);
  };
  const posts: Mesh[] = [];

  for (const end of [-1, 1]) {
    for (let i = 0; i < 5; i++) panel(2, 3, i * 2 - 4, 0, end * 10, false, pane);
    if (end > 0) panel(10, 1, 0, 3, end * 10, false, mesh(10, 1, 0.1, 0.75));
    for (const side of [-1, 1]) {
      panel(2, 3, side * 5, 0, end * 9, true, pane);
      panel(2, 2, side * 5, 0, end * 7, true, pane);
      panel(2, 1, side * 5, 3, end * 9, true, mesh(2, 1, 0.1, 0.75));
      panel(2, 1, side * 5, 2, end * 7, true, mesh(2, 1, 0.1, 0.75));
      // The gates are next to the net.
      panel(5, 3, side * 5, 0, end * 3.5, true, mesh(5, 3, 0.1, 0.6));
      post(side * 5, end * 10, 4);
      post(side * 5, end * 8, 4);
      post(side * 5, end * 6, 3);
      post(side * 5, end * 1, 3);
    }
  }

  // The sign of the club, on top of the far wall.
  const sign = new Mesh(new BoxGeometry(10, 0.95, 0.06), new MeshLambertMaterial({ color: "#141b2e" }));
  sign.position.set(0, 3.52, -10.06);
  const name = new Mesh(new PlaneGeometry(10, 0.95), new MeshBasicMaterial({ map: printSign("VETRO"), transparent: true }));
  name.position.set(0, 3.52, -10.02);
  group.add(sign, name);
  posts.push(sign, name);

  const net = mesh(10, 0.84, 0.06, 0.8);
  panel(10, 0.84, 0, 0, 0, false, net);
  const tape = new Mesh(new BoxGeometry(10, 0.055, 0.02), new MeshBasicMaterial({ color: "#ffffff" }));
  tape.position.y = 0.875;
  tape.castShadow = true;
  group.add(tape);
  posts.push(tape);
  post(-5, 0, 0.98, 0.07);
  post(5, 0, 0.98, 0.07);

  return {
    group,
    raise(share: number) {
      shown.value = share;
      for (const part of posts) part.scale.y = Math.max(0.001, share);
    },
    update(time: number, touches: readonly Touch[]) {
      const recent = touches.filter(({ what, at }) => what === "glass" && at <= time && time - at < 1.2).slice(-HITS);
      hits.value.forEach((hit, i) => {
        const touch = recent[i];
        if (touch) hit.set(touch.spot.x, touch.spot.y, touch.spot.z, time - touch.at);
        else hit.w = -1;
      });
    },
  };
}
