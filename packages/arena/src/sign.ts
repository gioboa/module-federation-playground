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
