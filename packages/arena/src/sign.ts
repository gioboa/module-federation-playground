/** Colours of the arena while a giant is in it, all as #rrggbb. */
export interface World {
  skyTop: string;
  skyLow: string;
  floor: string;
  line: string;
  /** Rim of the giant's bullets. */
  bullet: string;
  /** Text that is readable on the sky. */
  ink: string;
}

/**
 * What a giant says about itself. It travels in the remote's mf-manifest.json,
 * so the arena can change its colours before it downloads any code.
 */
export interface GiantSign {
  title: string;
  /** One line under the name. */
  epithet: string;
  /** Name of the weapon that it leaves behind. */
  weapon: string;
  world: World;
}

/** For the `additionalData` hook of the Vite plugin, which puts it into the manifest. */
export function writeSign(sign: GiantSign) {
  return ({ stats }: { stats: object }) => Object.assign(stats, { giant: sign }) as never;
}

const COLORS = ["skyTop", "skyLow", "floor", "line", "bullet", "ink"] as const;
const COLOR = /^#[0-9a-f]{6}$/i;
const text = (value: unknown, most: number) => (typeof value === "string" ? value.slice(0, most) : "");

/** Reads a sign from a manifest of unknown origin, or returns undefined. */
export function readSign(manifest: unknown): GiantSign | undefined {
  const sign = (manifest as { giant?: Partial<GiantSign> } | null)?.giant;
  const title = text(sign?.title, 16);
  const world = sign?.world;
  if (!title || !world || !COLORS.every((key) => COLOR.test(world[key]))) return;
  return {
    title,
    epithet: text(sign?.epithet, 80),
    weapon: text(sign?.weapon, 24) || "Something",
    world: Object.fromEntries(COLORS.map((key) => [key, world[key]])) as unknown as World,
  };
}
