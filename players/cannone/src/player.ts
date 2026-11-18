import type { Player } from "@vetro/court";

/** If it can be smashed, it is smashed. */
export const player: Player = {
  play({ me, ball, stretch, volley, random }) {
    const x = random() < 0.5 ? -2.6 : 2.6;

    if (ball.y > 1.85) return me.z < 6.5 ? { shot: "remate", x, depth: 6.2, pace: 0.95 } : { shot: "vibora", x, depth: 7.5, pace: 0.7 };
    if (stretch > 0.75) return { shot: "globo", x: 0, depth: 7.8, pace: 0.5 };
    return { shot: volley ? "volea" : "derecha", x, depth: 7, pace: 0.72 };
  },
};
