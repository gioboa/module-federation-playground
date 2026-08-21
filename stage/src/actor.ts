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

  return {
    group,
    giant,
    position: group.position,
    hit: () => (flash = Math.min(1, flash + 0.35)),
    move(x: number, z: number, seconds: number) {
      glide = { from: group.position.clone(), to: new Vector3(x, 0, z), age: 0, seconds };
    },
    /** Returns true at the moment it touches the floor. */
    update(dt: number, time: number, mood: number, beat: number) {
      age += dt;
      if (pieces) {
        for (const { part, way, spin } of pieces) {
          way.y -= dt * 16;
          part.position.addScaledVector(way, dt);
          part.rotation.x += spin.x * dt;
          part.rotation.y += spin.y * dt;
          if (age > 1.4) part.scale.multiplyScalar(Math.exp(-dt * 4));
        }
        return false;
      }
      giant.update(dt, time, mood, beat);
      if (glide) {
        glide.age += dt;
        const part = clamp(glide.age / glide.seconds);
        group.position.lerpVectors(glide.from, glide.to, part * part * (3 - 2 * part));
        if (part === 1) glide = undefined;
      }
      // Falls from above, then squashes and stretches until it is at rest.
      const fall = clamp(age / 0.55);
      group.position.y = lerp(16, 0, fall * fall);
      const since = age - 0.55;
      const squash = since > 0 ? Math.exp(-since * 5) * Math.cos(since * 17) * 0.28 : -0.15;
      const hop = flash * 0.025;
      group.scale.set(1 + squash * 0.6 + hop, 1 - squash - hop, 1 + squash * 0.6 + hop);
      flash *= Math.exp(-dt * 11);
      for (const { material, glow } of paints) material.emissive.copy(glow).lerp(WHITE, flash * 0.5);
      const lands = !landed && since > 0;
      landed ||= lands;
      return lands;
    },
    /** Every part of the toy goes its own way. */
    shatter(stage: Object3D) {
      const centre = group.position.clone().setY(1.6);
      const parts: Object3D[] = [];
      group.traverse((part) => part instanceof Mesh && parts.push(part));
      pieces = parts.map((part) => {
        stage.attach(part);
        const way = part.position.clone().sub(centre).normalize().multiplyScalar(4 + Math.random() * 6);
        way.y = Math.abs(way.y) + 5 + Math.random() * 6;
        return { part, way, spin: new Vector3().randomDirection().multiplyScalar(8) };
      });
      age = 0;
    },
    dispose() {
      group.removeFromParent();
      const parts = [group, ...(pieces ?? []).map(({ part }) => part)];
      for (const root of parts) {
        root.removeFromParent();
        root.traverse((part) => {
          if (!(part instanceof Mesh)) return;
          part.geometry.dispose();
          for (const material of [part.material].flat() as Material[]) material.dispose();
        });
      }
    },
  };
}

export type Actor = ReturnType<typeof createActor>;
