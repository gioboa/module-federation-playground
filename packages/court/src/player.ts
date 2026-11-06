import type { Spot, Vec } from "./dimensions.ts";
import type { ShotName } from "./shots.ts";

/**
 * The court at the moment of the hit, as the player sees it: they always look towards -z,
 * their right is +x and the net is at z = 0, whichever side they play on.
 */
export type Situation = {
  me: Spot;
  mate: Spot;
  rivals: readonly [Spot, Spot];
  ball: Vec;
  /** The ball has not bounced yet. */
  volley: boolean;
  /** It came back from the glass. */
  glass: boolean;
  /** 0 with all the time in the world, 1 at full stretch. */
  stretch: number;
  /** Shots in this rally so far. */
  shots: number;
  /** The game is decided by this point. */
  golden: boolean;
  /** From 0 to 1. Use this instead of Math.random, and a match can be played again. */
  random: () => number;
};

/** Where the ball should bounce on the other side. */
export type Play = {
  shot: ShotName;
