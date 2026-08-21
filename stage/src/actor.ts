import { Color, DataTexture, Group, type Material, Mesh, MeshToonMaterial, NearestFilter, type Object3D, RedFormat, Vector3 } from "three";
import { clamp, type Giant, type GiantModule, lerp, type Paint } from "@colossi/arena";

/** Three flat tones, as on painted wood. */
const tones = new DataTexture(new Uint8Array([120, 190, 255]), 3, 1, RedFormat);
tones.minFilter = tones.magFilter = NearestFilter;
tones.needsUpdate = true;

const WHITE = new Color("#ffffff");

/** A giant on the stage: it drops in, flashes when it is hit, and falls to pieces. */
export function createActor({ create }: GiantModule) {
  const paints: { material: MeshToonMaterial; glow: Color; strength: number }[] = [];
  const paint: Paint = (color, { shine = false, glow = 0 } = {}) => {
    const material = new MeshToonMaterial({ color, gradientMap: shine ? null : tones });
    const own = new Color(color).multiplyScalar(glow);
    material.emissive.copy(own);
    paints.push({ material, glow: own, strength: glow });
    return material;
  };
  const giant: Giant = create(paint);
  const group = new Group();
  group.add(giant.object);
  giant.object.traverse((part) => {
    if (part instanceof Mesh) part.castShadow = part.receiveShadow = true;
  });

  let flash = 0;
  let age = 0;
  let landed = false;
  let glide: { from: Vector3; to: Vector3; age: number; seconds: number } | undefined;
  let pieces: { part: Object3D; way: Vector3; spin: Vector3 }[] | undefined;
