import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, DynamicDrawUsage, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshToonMaterial, RingGeometry, TorusGeometry, Vector2 } from "three";
import { clamp, lerp } from "@colossi/arena";
import { RADIUS } from "./backdrop.ts";

export const REACH = 0.2;
const SPEED = 8.5;
const DASH = { speed: 30, seconds: 0.17, safe: 0.34, rest: 1.05 };
const TRAIL = 22;

/** The spinning top. It leans into every turn and leaves a ribbon behind. */
export function createPlayer() {
  const group = new Group();
  const top = new Group();
  const red = new MeshToonMaterial({ color: "#ff4b33" });
  const cream = new MeshToonMaterial({ color: "#fff3d6" });
  const profile = [[0, 0], [0.09, 0.08], [0.2, 0.3], [0.5, 0.62], [0.52, 0.74], [0.36, 0.88], [0.1, 0.95], [0, 0.96]];
  const body = new Mesh(new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 32), red);
  const band = new Mesh(new TorusGeometry(0.46, 0.09, 10, 32), cream);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.66;
  const pin = new Mesh(new CylinderGeometry(0.06, 0.06, 0.4, 12), cream);
  pin.position.y = 1.1;
  const spot = new Mesh(new CylinderGeometry(0.1, 0.1, 0.03, 12), cream);
  spot.position.set(0.24, 0.9, 0);
  for (const part of [body, band, pin, spot]) part.castShadow = true;
  top.add(body, band, pin, spot);

  // Where the player can really be hit, which is much smaller than the top.
  const heart = new Mesh(new RingGeometry(0, REACH, 20), new MeshBasicMaterial({ color: "#ffffff", depthTest: false, transparent: true }));
  heart.rotation.x = -Math.PI / 2;
  heart.position.y = 0.7;
  heart.renderOrder = 5;

  const ribbon = new BufferGeometry();
  const points = new BufferAttribute(new Float32Array(TRAIL * 6), 3).setUsage(DynamicDrawUsage);
  ribbon.setAttribute("position", points);
  ribbon.setIndex(Array.from({ length: TRAIL - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
  const ribbonPaint = new MeshBasicMaterial({ color: "#fff3d6", side: DoubleSide });
  const trail = new Mesh(ribbon, ribbonPaint);
  trail.frustumCulled = false;
  const path: { x: number; z: number }[] = [];

  group.add(top, heart);
  const state = { x: 0, z: 6.5, vx: 0, vz: 0, safe: 0, dashing: 0, rest: 0, out: false };
  const way = { x: 0, z: -1 };

  function reset() {
    Object.assign(state, { x: 0, z: 6.5, vx: 0, vz: 0, safe: 1.5, dashing: 0, rest: 0, out: false });
    path.length = 0;
    top.rotation.set(0, 0, 0);
    group.visible = trail.visible = true;
  }

  return {
    group,
    trail,
    state,
    reset,
    paint: (color: string) => ribbonPaint.color.copy(new Color(color)),
    /** Moves by a wish of length 0 to 1. Returns true when a dash begins. */
    step(dt: number, wish: { x: number; z: number }, dash: boolean) {
      const length = Math.hypot(wish.x, wish.z);
      const scale = length > 1 ? 1 / length : 1;
      if (length > 0.1) {
        way.x = wish.x / length;
        way.z = wish.z / length;
      }
      const starts = dash && state.rest <= 0;
      if (starts) {
        state.dashing = DASH.seconds;
        state.safe = Math.max(state.safe, DASH.safe);
        state.rest = DASH.rest;
      }
      if (state.dashing > 0) {
        state.vx = way.x * DASH.speed;
        state.vz = way.z * DASH.speed;
      } else {
        const grip = 1 - Math.exp(-dt * 18);
        state.vx = lerp(state.vx, wish.x * scale * SPEED, grip);
        state.vz = lerp(state.vz, wish.z * scale * SPEED, grip);
      }
      state.dashing -= dt;
      state.safe -= dt;
      state.rest -= dt;
      state.x += state.vx * dt;
      state.z += state.vz * dt;
      const far = Math.hypot(state.x, state.z);
      if (far > RADIUS - 0.5) {
        state.x *= (RADIUS - 0.5) / far;
        state.z *= (RADIUS - 0.5) / far;
      }
      return starts;
    },
    dash: () => clamp(1 - state.rest / DASH.rest),
    draw(dt: number, time: number) {
      group.position.set(state.x, 0, state.z);
      if (state.out) {
        // Out of spin: it wobbles and falls over.
        top.rotation.z = lerp(top.rotation.z, 1.45, 1 - Math.exp(-dt * 3));
        top.rotation.y += dt * 3 * (1.45 - top.rotation.z);
      } else {
        body.rotation.y = band.rotation.z = time * 22;
        spot.position.set(Math.cos(time * 22) * 0.24, 0.9, Math.sin(time * 22) * 0.24);
        top.rotation.set(state.vz * 0.045, 0, state.vx * -0.045 + Math.sin(time * 9) * 0.03);
      }
      heart.visible = !state.out;
      top.visible = state.out || state.safe <= 0 || state.dashing > 0 || Math.sin(time * 40) > -0.3;

      path.unshift({ x: state.x, z: state.z });
      path.length = Math.min(path.length, TRAIL);
      for (let i = 0; i < TRAIL; i++) {
        const here = path[Math.min(i, path.length - 1)];
        const next = path[Math.min(i + 1, path.length - 1)];
        const dx = here.x - next.x;
        const dz = here.z - next.z;
        const step = Math.hypot(dx, dz) || 1;
        const wide = 0.24 * (1 - i / (TRAIL - 1));
        points.setXYZ(i * 2, here.x - (dz / step) * wide, 0.12, here.z + (dx / step) * wide);
        points.setXYZ(i * 2 + 1, here.x + (dz / step) * wide, 0.12, here.z - (dx / step) * wide);
      }
      points.needsUpdate = true;
    },
  };
}
