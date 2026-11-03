import { BALL, clamp, GRAVITY, netHeight, type Vec } from "./dimensions.ts";

/** The speed that takes the ball from a hand to a spot on the floor, slowed down as much as the net asks for. */
export function aim(from: Vec, x: number, z: number, pace: number, clearance = 0.18): Vec {
  const distance = Math.hypot(x - from.x, z - from.z);
  const share = Math.abs(from.z) / Math.max(0.01, Math.abs(from.z - z));
  const net = netHeight(from.x + (x - from.x) * share) + BALL + clearance;
  let time = distance / pace;
  // On a parabola, the height at a share s of the way is a straight line plus g/2 · t² · s(1 - s).
  const line = from.y + (BALL - from.y) * share;
  const lift = (GRAVITY / 2) * share * (1 - share);
  if (net > line && lift > 0) time = Math.max(time, Math.sqrt((net - line) / lift));
  time = clamp(time, 0.12, 2.6);
  return {
    x: (x - from.x) / time,
    y: (BALL - from.y) / time + (GRAVITY / 2) * time,
    z: (z - from.z) / time,
  };
}
