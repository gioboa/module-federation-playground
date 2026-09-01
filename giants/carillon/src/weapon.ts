import type { Weapon } from "@colossi/arena";

/** Notes that leave in a wide chord and find their own way. */
export const weapon: Weapon = {
  name: "Echo",
  color: "#ff5fa2",
  interval: 0.2,
  fire(gun, count) {
    const wide = 0.5 + (count % 3) * 0.35;
    for (const side of [-1, 1]) gun.shoot({ angle: side * wide, home: 5.5, speed: 13, damage: 0.98, size: 0.42 });
  },
};
