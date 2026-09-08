import type { Weapon } from "@colossi/arena";

/** Every shot has a twin that goes the other way and thinks better of it. */
export const weapon: Weapon = {
  name: "Reflection",
  color: "#19b5d8",
  interval: 0.17,
  fire(gun) {
    for (const side of [-1, 1]) {
      gun.shoot({ side: side * 0.25, damage: 0.8, size: 0.36 });
      gun.shoot({ angle: side * 2.3, home: 7.5, speed: 15, damage: 0.8, size: 0.36 });
    }
  },
};
