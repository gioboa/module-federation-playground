import {
  BackSide, CircleGeometry, Color, ConeGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshToonMaterial,
  Quaternion, ShaderMaterial, ShadowMaterial, SphereGeometry, TorusGeometry, Vector3, Vector4, BoxGeometry,
} from "three";
import { TAU, type World } from "@colossi/arena";
import { changeWorld, worldGLSL, worldUniforms } from "./shaders/world.ts";

export const RADIUS = 10;
const RIPPLES = 6;

const sky = new ShaderMaterial({
  uniforms: worldUniforms,
  side: BackSide,
  depthWrite: false,
  vertexShader: `varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    ${worldGLSL}
    varying vec3 vWay;
    void main() {
      vec3 way = normalize(vWay);
      float angle = atan(way.z, way.x);
      // The wipe reaches the horizon after the floor, then climbs.
      float now = arrived(12.0 + (way.y + 0.6) * 14.0, angle);
      vec3 top = mix(uSkyTop[0], uSkyTop[1], now);
      vec3 low = mix(uSkyLow[0], uSkyLow[1], now);
      float height = smoothstep(-0.35, 0.75, way.y);
      // Sun rays from the horizon behind the giant.
      vec2 from = vec2(way.x, way.y + 0.42);
      float rays = step(0.0, sin(atan(from.y, from.x) * 22.0 + uTime * 0.25));
      vec3 color = mix(low, top, height);
      color = mix(color, low, rays * 0.32 * smoothstep(0.9, 0.0, way.y) * step(way.z, 0.4));
      gl_FragColor = vec4(color, 1.0);
    }
  `,
});

const ripples = Array.from({ length: RIPPLES }, () => new Vector4(0, 0, 99, 0));
let nextRipple = 0;

const floor = new ShaderMaterial({
  uniforms: { ...worldUniforms, uRipples: { value: ripples } },
  vertexShader: `varying vec2 vAt; void main() { vAt = position.xy * vec2(1.0, -1.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    ${worldGLSL}
    uniform vec4 uRipples[${RIPPLES}]; // x, z, age, strength
    varying vec2 vAt;
    float line(float at, float width) {
      float soft = fwidth(at) * 1.2;
      return 1.0 - smoothstep(width, width + soft, abs(at));
    }
    void main() {
      vec2 at = vAt;
      float lift = 0.0;
      for (int i = 0; i < ${RIPPLES}; i++) {
        vec4 ripple = uRipples[i];
        vec2 away = at - ripple.xy;
        float far = length(away) + 0.001;
        float ring = exp(-pow((far - ripple.z * 13.0) * 1.1, 2.0)) * ripple.w * exp(-ripple.z * 2.2);
        at += away / far * ring * 0.9;
        lift += ring;
      }
      float far = length(at);
      float angle = atan(at.y, at.x);
      float now = arrived(length(vAt), angle);
      vec3 base = mix(uFloor[0], uFloor[1], now);
      vec3 ink = mix(uLine[0], uLine[1], now);
      float pulse = exp(-fract(uBeat) * 4.0);
      float turned = angle + uTime * 0.05;
      // A painted board: petals in the middle, then rings, then a checked border.
      float petals = 2.6 + 0.9 * cos(turned * 8.0) + pulse * 0.18;
      float marks = step(far, petals) * 0.42;
      marks = max(marks, line(far - petals - 0.35, 0.05));
      marks = max(marks, line(far - 5.6 - pulse * 0.1, 0.06));
      marks = max(marks, line(far - 5.95, 0.02));
      float checks = step(0.0, sin(turned * 36.0)) * step(8.9, far);
      marks = max(marks, checks);
      marks = max(marks, line(far - 8.85, 0.05));
      vec3 color = mix(base, ink, clamp(marks, 0.0, 1.0));
      color = mix(color, vec3(1.0), clamp(lift * 0.8, 0.0, 0.8));
      gl_FragColor = vec4(color, 1.0);
    }
  `,
});

/** Sends a wave over the floor. */
export function ripple(x: number, z: number, strength = 1) {
  ripples[nextRipple++ % RIPPLES].set(x, z, 0, strength);
}

/** The painted board, the sky, and the toys that float around them. */
export function createBackdrop() {
  const group = new Group();
  const board = new Mesh(new CircleGeometry(RADIUS, 96), floor);
  board.rotation.x = -Math.PI / 2;
  const shadows = new Mesh(new CircleGeometry(RADIUS, 48), new ShadowMaterial({ opacity: 0.2 }));
  shadows.rotation.x = -Math.PI / 2;
  shadows.position.y = 0.02;
  shadows.receiveShadow = true;

  const rimPaint = new MeshToonMaterial();
  const rim = new Mesh(new CylinderGeometry(RADIUS + 0.25, RADIUS - 0.9, 1.6, 96, 1), rimPaint);
  rim.position.y = -0.83;
  group.add(new Mesh(new SphereGeometry(90, 48, 24), sky), board, shadows, rim);

  const drifting = [
    new BoxGeometry(1.2, 1.2, 1.2), new ConeGeometry(0.8, 1.5, 24), new SphereGeometry(0.75, 24, 16), new TorusGeometry(0.7, 0.28, 12, 28),
  ].map((shape, kind) => {
    const paint = new MeshToonMaterial();
    const mesh = new InstancedMesh(shape, paint, 14);
    mesh.frustumCulled = false;
    group.add(mesh);
    const places = Array.from({ length: 14 }, (_, i) => {
      const n = i * 4 + kind;
      return { angle: n * 2.39996, far: 14 + ((n * 7) % 17), high: -9 + ((n * 5) % 15), size: 0.7 + ((n * 3) % 5) * 0.28, spin: 0.2 + ((n * 11) % 7) * 0.08 };
    });
    return { mesh, paint, places };
  });

  const target = { rim: new Color(), drift: [new Color(), new Color(), new Color(), new Color()] };
  const matrix = new Matrix4();
  const turn = new Quaternion();
  const axis = new Vector3(0.4, 1, 0.3).normalize();
  const place = new Vector3();
  const size = new Vector3();

  return {
    group,
    world(world: World, atOnce = false) {
      changeWorld(world);
      if (atOnce) {
        changeWorld(world);
        worldUniforms.uWipe.value = 100;
      }
      target.rim.set(world.line);
      [world.line, world.floor, world.bullet, world.skyLow].forEach((color, i) => target.drift[i].set(color));
      if (atOnce) {
        rimPaint.color.copy(target.rim);
        drifting.forEach(({ paint }, i) => paint.color.copy(target.drift[i]));
      }
    },
    update(dt: number, time: number, beat: number) {
      worldUniforms.uTime.value = time;
      worldUniforms.uBeat.value = beat;
      worldUniforms.uWipe.value += dt * (8 + worldUniforms.uWipe.value * 1.6);
      for (const ripple of ripples) ripple.z += dt;
      const ease = 1 - Math.exp(-dt * 4);
      rimPaint.color.lerp(target.rim, ease);
      drifting.forEach(({ mesh, paint, places }, kind) => {
        paint.color.lerp(target.drift[kind], ease);
        places.forEach(({ angle, far, high, size: scale, spin }, i) => {
          const now = angle + time * 0.02 * (1 + (i % 3));
          place.set(Math.cos(now) * far, high + Math.sin(time * 0.6 + i) * 0.6, Math.sin(now) * far);
          turn.setFromAxisAngle(axis, (time * spin + i) % TAU);
          mesh.setMatrixAt(i, matrix.compose(place, turn, size.setScalar(scale)));
        });
        mesh.instanceMatrix.needsUpdate = true;
      });
    },
  };
}

