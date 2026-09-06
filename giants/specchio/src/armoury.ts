import { type Fight, type Gun, turnTowards, type Weapon, type WeaponModule } from "@colossi/arena";

/** Weapons of the other giants. Each is loaded from the giant that owns it, when it is needed. */
const OWNERS: Record<string, () => Promise<WeaponModule>> = {
  "Paper blades": () => import("girandola/weapon"),
  Echo: () => import("carillon/weapon"),
  "Double six": () => import("domino/weapon"),
  "Second hand": () => import("orologio/weapon"),
};

const plain: Weapon = {
  name: "Spark",
  color: "#14708c",
  interval: 0.12,
  fire: (gun, count) => gun.shoot({ side: count % 2 ? 0.2 : -0.2 }),
};

/** Finds the weapon that the player holds, or a plain one if its owner does not answer. */
export async function borrow(name: string): Promise<Weapon> {
  try {
    return (await OWNERS[name]?.())?.weapon ?? plain;
  } catch (error) {
    console.error(error);
    return plain;
  }
}

/** Turns the weapon around: the same shots, slower, fired at the player. */
export function against(fight: Fight, from: () => { x: number; z: number }): Gun {
  return {
    shoot({ angle = 0, speed = 21, size = 0.34, side = 0, home = 0 }) {
      const { x, z } = from();
      const ahead = fight.aim(x, z);
      fight.shoot({
        x: x - Math.sin(ahead) * side * 2,
        z: z + Math.cos(ahead) * side * 2,
        // Bullets do not follow the player, so a homing shot starts closer to its target.
        angle: home ? turnTowards(ahead + angle, ahead, home * 0.12) : ahead + angle,
        speed: speed * 0.36,
        size: size * 1.75,
      });
    },
  };
}
