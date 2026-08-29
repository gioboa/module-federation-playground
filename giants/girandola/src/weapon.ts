import type { Weapon } from "@colossi/arena";

/** Three blades that swing across each other on their way. */
export const weapon: Weapon = {
  name: "Paper blades",
  color: "#ffb020",
  interval: 0.25,
  fire(gun, count) {
    const flip = count % 2 ? 1 : -1;
    for (const side of [-1, 0, 1]) gun.shoot({ angle: side * 0.09, wave: side * flip * 9, speed: 17, damage: 1.05, size: 0.46 });
  },
};
