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
