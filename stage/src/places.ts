import type { Built, Venue } from "@vetro/court";
import { Color, type DirectionalLight, type HemisphereLight, type Scene, Vector3 } from "three";

/** Seconds to sink into the ground, and to grow out of it. */
const DOWN = 0.45;
const UP = 1.3;

type Standing = { venue: Venue; built: Built };

/** Changes the place around the court while the match goes on. */
export function createPlaces(scene: Scene, sun: DirectionalLight, air: HemisphereLight, lay: (deck: Venue["deck"]) => void, calm: boolean) {
  let now: Standing | undefined;
  let next: Venue | undefined;
  /** Its sky stays until the new one covers it. */
  let old: Standing | undefined;
  let step = 1;
  let sinking = 0;
  const light = { sun: new Color(), sky: new Color(), ground: new Color(), from: new Vector3() };

  const remove = ({ built }: Standing) => {
    scene.remove(built.land, built.air);
    built.dispose();
  };

  function raise(venue: Venue) {
    if (old) remove(old);
    old = now;
    if (old) {
      scene.remove(old.built.land);
      old.built.air.renderOrder = -11;
    }
    const built = venue.build();
    built.air.renderOrder = -10;
    now = { venue, built };
    scene.add(built.land, built.air);
    lay(venue.deck);
    light.sun.set(venue.sun.color);
    light.sky.set(venue.air.sky);
    light.ground.set(venue.air.ground);
    light.from.set(...venue.sun.from);
    step = calm || !old ? 1 : 0;
    // The first place is simply there.
    if (step === 1) shine(1);
  }

  function shine(share: number) {
    if (!now) return;
    const { venue } = now;
    sun.color.lerp(light.sun, share);
    sun.position.lerp(light.from, share);
    sun.intensity += (venue.sun.strength - sun.intensity) * share;
    air.color.lerp(light.sky, share);
    air.groundColor.lerp(light.ground, share);
    air.intensity += (venue.air.strength - air.intensity) * share;
  }

  /** Shoots a little too high, then settles. */
  const grow = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

  return {
    show(venue: Venue) {
      if (venue === (next ?? now?.venue)) return;
      next = venue;
      if (!now || calm) {
        raise(venue);
        next = undefined;
      }
    },
    update(delta: number, cheer: number) {
      if (!now) return;
      if (next) {
        sinking = Math.min(1, sinking + delta / DOWN);
        now.built.land.scale.y = Math.max(0.001, 1 - sinking ** 2);
        if (sinking === 1) {
          raise(next);
          next = undefined;
          sinking = 0;
        }
      }
      step = Math.min(1, step + delta / UP);
      if (!next) now.built.land.scale.y = Math.max(0.001, grow(step));
      shine(1 - Math.exp(-delta * 5));
      const shown = Math.min(1, step * 1.6);
      if (shown === 1 && old) {
        remove(old);
        old = undefined;
      }
      old?.built.update(delta, 1, 0);
      now.built.update(delta, shown, cheer);
    },
    dispose() {
      for (const place of [old, now]) if (place) remove(place);
      old = now = undefined;
    },
  };
}
