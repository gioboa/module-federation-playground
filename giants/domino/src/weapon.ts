import type { Weapon } from "@colossi/arena";

/** Twelve pips at once. Get close, then wait for the next one. */
export const weapon: Weapon = {
  name: "Double six",
  color: "#ffffff",
  interval: 0.62,
  fire(gun) {
    for (let i = 0; i < 12; i++) gun.shoot({ angle: (i - 5.5) * 0.036, speed: 17 + (i % 3) * 3, side: ((i % 4) - 1.5) * 0.18, damage: 0.9, size: 0.4 });
  },
};
