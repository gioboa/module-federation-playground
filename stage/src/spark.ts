import type { Weapon } from "@colossi/arena";

/** What the player starts with. */
export const spark: Weapon = {
  name: "Spark",
  color: "#ff4b33",
  interval: 0.11,
  fire(gun, count) {
    gun.shoot({ side: count % 2 ? 0.2 : -0.2 });
  },
};
