const SHOTS = ["globo", "chiquita", "dejada", "derecha", "remate", "vibora"];
const any = (random, low, high) => low + random() * (high - low);

/** Has no plan. Written in plain JavaScript, because that is all a player needs to be. */
export const player = {
  play({ random }) {
    return {
      shot: SHOTS[Math.floor(random() * SHOTS.length)],
      x: any(random, -4, 4),
      depth: any(random, 2.5, 8.5),
      pace: any(random, 0.2, 0.9),
    };
  },
};
