import { type Touch } from "@vetro/court";
import { Color, Group, Mesh, PlaneGeometry, ShaderMaterial, ShadowMaterial, Vector2, Vector4 } from "three";

const MARKS = 10;

const vertex = /* glsl */ `
  varying vec2 at;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    at = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 before;
  uniform vec3 after;
  uniform vec3 wave; // x, z and how far it got
  uniform float drawn;
  uniform vec4 marks[${MARKS}]; // x, z, age and force
  uniform vec2 arrival;
  uniform float arrived;
  varying vec2 at;

  float grain(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }

  // One painted line: how far off its axis, and how far along it.
  float paint(float off, float along, float length) {
    float soft = fwidth(off);
    float wide = max(0.028, soft * 0.55);
    float end = length * drawn;
    return (1.0 - smoothstep(wide, wide + soft, abs(off))) * step(abs(along), end) * step(0.001, drawn);
  }

  void main() {
    float reach = distance(at, wave.xy);
    float front = wave.z - reach;
    vec3 turf = mix(before, after, smoothstep(0.0, 0.5, front));
    float inside = step(abs(at.x), 5.0) * step(abs(at.y), 10.0);
    turf *= mix(mix(0.9, 1.0, smoothstep(14.0, 40.0, length(at))), 1.0, inside);
    float near = 1.0 - smoothstep(14.0, 45.0, length(at));
    turf *= 1.0 + (grain(at * 55.0) - 0.5) * 0.05 * near;

    float lines = paint(abs(at.x) - 5.0, at.y, 10.0);
    lines = max(lines, paint(abs(at.y) - 10.0, at.x, 5.0));
    lines = max(lines, paint(abs(at.y) - 6.95, at.x, 5.0));
    lines = max(lines, paint(at.x, at.y, 7.15));
    turf = mix(turf, vec3(1.0), lines * 0.94);

    float crest = smoothstep(0.7, 0.0, abs(front)) * step(0.01, wave.z) * smoothstep(40.0, 12.0, reach);
    turf += crest * 0.28;

    for (int i = 0; i < ${MARKS}; i++) {
      vec4 mark = marks[i];
      if (mark.w <= 0.0 || mark.z > 1.6) continue;
      float gone = mark.z / 1.6;
      float far = distance(at, mark.xy);
      float ring = smoothstep(0.05, 0.0, abs(far - (0.08 + 0.75 * sqrt(gone)))) * 0.55;
      float dot = smoothstep(0.09, 0.05, far) * 0.8;
      turf = mix(turf, vec3(1.0), (ring + dot) * pow(1.0 - gone, 1.6) * mark.w);
    }
    float landing = smoothstep(0.12, 0.0, abs(distance(at, arrival) - arrived * 2.4)) * max(0.0, 1.0 - arrived);
    turf = mix(turf, vec3(1.0), landing * step(0.001, arrived));

    gl_FragColor = vec4(turf, 1.0);
    #include <colorspace_fragment>
  }
`;

/** The turf, its lines, and what the match leaves on it. */
export function createFloor(color: string) {
  const uniforms = {
    before: { value: new Color(color) },
    after: { value: new Color(color) },
    wave: { value: new Vector4(0, 0, 400, 0) },
    drawn: { value: 1 },
    marks: { value: Array.from({ length: MARKS }, () => new Vector4()) },
    arrival: { value: new Vector2() },
    arrived: { value: 0 },
  };
  const geometry = new PlaneGeometry(240, 240).rotateX(-Math.PI / 2);
  const turf = new Mesh(geometry, new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment }));
  const shade = new Mesh(new PlaneGeometry(26, 34).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.3 }));
  shade.position.y = 0.006;
  shade.receiveShadow = true;
  const group = new Group();
  group.add(turf, shade);

  const sky = new Color(color);

  return {
    group,
    /** What the turf turns into, far away. */
    sky,
    /** Paints the turf in another colour, starting from one spot. */
    repaint(next: string, x: number, z: number) {
      uniforms.before.value.copy(uniforms.after.value);
      uniforms.after.value.set(next);
      uniforms.wave.value.set(x, z, 0.01, 0);
    },
    arrive(x: number, z: number) {
      uniforms.arrival.value.set(x, z);
      uniforms.arrived.value = 0.001;
    },
    draw(share: number) {
      uniforms.drawn.value = share;
    },
    update(time: number, touches: readonly Touch[], delta: number) {
      const wave = uniforms.wave.value;
      // The wave gets there last.
      if (wave.z > 9) sky.lerp(uniforms.after.value, 1 - Math.exp(-delta * 9));
      if (wave.z < 400) wave.z += delta * (7 + wave.z * 2.4);
      if (uniforms.arrived.value > 0) uniforms.arrived.value = Math.min(1, uniforms.arrived.value + delta * 1.4);
      const recent = touches.filter(({ what, at }) => what === "floor" && at <= time && time - at < 1.6).slice(-MARKS);
      uniforms.marks.value.forEach((mark, i) => {
        const touch = recent[i];
        if (touch) mark.set(touch.spot.x, touch.spot.z, time - touch.at, Math.min(1, touch.force / 5));
        else mark.w = 0;
      });
    },
  };
}
