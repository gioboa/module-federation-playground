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
