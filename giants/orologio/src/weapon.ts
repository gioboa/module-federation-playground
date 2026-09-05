import type { Weapon } from "@colossi/arena";

/** Tick, tick, tick, tick. */
export const weapon: Weapon = {
  name: "Second hand",
  color: "#8b5cff",
  interval: 0.05,
  fire(gun, count) {
    gun.shoot({ angle: Math.sin(count * 0.55) * 0.045, speed: 30, damage: 0.56, size: 0.26 });
  },
};
