import { type Contact, moveAt, type Rally, type Spot, view } from "@vetro/court";
import { Color, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from "three";

const vertex = /* glsl */ `
  varying vec2 at;
  void main() {
    at = uv - 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const rings = /* glsl */ `
  uniform vec3 color;
  uniform float strength;
  uniform float time;
  varying vec2 at;
  void main() {
    float far = length(at) * 2.0;
    float soft = fwidth(far);
    float inner = 1.0 - smoothstep(0.018, 0.018 + soft, abs(far - 0.52));
    float beat = fract(time * 0.9);
    float outer = (1.0 - smoothstep(0.012, 0.012 + soft, abs(far - mix(0.55, 0.96, beat)))) * (1.0 - beat);
    gl_FragColor = vec4(color, (inner + outer * 0.9) * strength);
    #include <colorspace_fragment>
  }
`;
const zone = /* glsl */ `
  uniform vec3 color;
  uniform float strength;
  uniform float time;
  uniform vec2 size;
  varying vec2 at;
  void main() {
    vec2 metres = at * size;
    float wide = fwidth(metres.x) + fwidth(metres.y);
    float slant = abs(fract((metres.x + metres.y) * 2.2 - time * 0.25) - 0.5);
    float stripes = smoothstep(0.17 - wide, 0.17 + wide, slant) * 0.32 + 0.1;
    vec2 edge = size * 0.5 - abs(metres);
    float along = edge.x < edge.y ? metres.y : metres.x;
    float border = (1.0 - smoothstep(0.05, 0.05 + wide, min(edge.x, edge.y))) * step(0.4, fract(along * 2.0));
    gl_FragColor = vec4(color, max(stripes, border) * strength);
    #include <colorspace_fragment>
  }
`;
const arrow = /* glsl */ `
  uniform vec3 color;
  uniform float strength;
  uniform float time;
  uniform vec2 size;
  varying vec2 at;
  void main() {
    vec2 metres = at * size;
    float left = size.y * 0.5 - metres.y;
    float soft = fwidth(metres.x) + 0.01;
    float line = (1.0 - smoothstep(0.045, 0.045 + soft, abs(metres.x))) * step(0.45, fract(left * 1.8 + time * 1.6)) * step(0.4, left);
    float head = (1.0 - smoothstep(0.0, soft, abs(metres.x) - left * 0.55)) * step(left, 0.42);
    gl_FragColor = vec4(color, max(line, head) * strength);
    #include <colorspace_fragment>
  }
`;

const ZONE = { wide: 4, long: 3 };

/** The part of a half where nobody is near, if there is one. */
export function findGap(pair: readonly Spot[], side: number) {
  let best = { x: 0, z: 0, far: 0 };
  for (let x = -2.8; x <= 2.81; x += 0.7) {
    for (let depth = 2; depth <= 8.01; depth += 0.75) {
      const far = Math.min(...pair.map((spot) => Math.hypot(spot.x - x, spot.z - depth * side)));
      if (far > best.far) best = { x, z: depth * side, far };
    }
  }
  return best.far > 4.1 ? best : undefined;
}

/** What a coach would draw on the court: who hits, who runs where, and the space that is left open. */
export function createTactics() {
  const group = new Group();
  const time = { value: 0 };
  const sign = (fragmentShader: string, color: string, wide: number, long: number, height: number) => {
    const material = new ShaderMaterial({
      uniforms: { time, color: { value: new Color(color) }, strength: { value: 0 }, size: { value: new Vector2(wide, long) } },
      vertexShader: vertex, fragmentShader, transparent: true, depthWrite: false, side: DoubleSide,
    });
    const part = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), material);
    part.scale.set(wide, 1, long);
    part.position.y = height;
    group.add(part);
    return { part, uniforms: material.uniforms as Record<string, { value: unknown }>, shown: 0 };
  };
  const circles = [0, 1, 2, 3].map(() => sign(rings, "#ffffff", 2.6, 2.6, 0.012));
  const run = sign(arrow, "#5cf0c0", 0.8, 1, 0.014);
  const open = sign(zone, "#ff5a48", ZONE.wide, ZONE.long, 0.01);
  let known: Contact | undefined;
  let gap: ReturnType<typeof findGap>;

  const fade = (one: ReturnType<typeof sign>, wish: number, delta: number) => {
    one.shown += (wish - one.shown) * (1 - Math.exp(-delta * 9));
    one.uniforms.strength!.value = one.shown;
    one.part.visible = one.shown > 0.01;
  };

  return {
    group,
    update(rally: Rally, contact: Contact | undefined, now: number, delta: number, wanted: boolean) {
      time.value += delta;
      const over = rally.decided !== undefined && now > rally.decided;
      const track = (place: number) => rally.moves[place]!.findLast(({ start }) => start <= now) ?? rally.moves[place]![0]!;
      const next = contact?.next;

      circles.forEach((circle, place) => {
        const { x, z } = moveAt(track(place), now);
        circle.part.position.setX(x).setZ(z);
        const hitter = contact?.place === place && now - contact.at < 0.7;
        const coming = next?.place === place;
        (circle.uniforms.color!.value as Color).set(coming ? "#e6f531" : "#ffffff");
        fade(circle, wanted && !over && (hitter || coming) ? 0.85 : 0, delta);
      });

      if (contact !== known) {
        known = contact;
        const rivals = contact && contact.place < 2 ? [2, 3] : [0, 1];
        const found = contact && findGap(rivals.map((place) => moveAt(track(place), contact.at)), rivals[0] === 0 ? 1 : -1);
        gap = found;
        if (found) open.part.position.setX(found.x).setZ(found.z);
      }
      // Red would get lost on terracotta.
      (open.uniforms.color!.value as Color).set(view.surface === "clay" ? "#ffe3dc" : "#ff5a48");
      fade(open, wanted && !over && gap ? 0.8 : 0, delta);

      const move = next && track(next.place);
      const from = move && moveAt(move, now);
      const distance = move && from ? Math.hypot(move.to.x - from.x, move.to.z - from.z) : 0;
      if (move && from && distance > 0.3) {
        run.part.position.setX((from.x + move.to.x) / 2).setZ((from.z + move.to.z) / 2);
        run.part.rotation.y = Math.atan2(from.x - move.to.x, from.z - move.to.z);
        run.part.scale.z = distance;
        (run.uniforms.size!.value as Vector2).y = distance;
      }
      fade(run, wanted && !over && distance > 1 ? 0.95 : 0, delta);
    },
  };
}
