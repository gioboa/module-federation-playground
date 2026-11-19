import type { Player } from "@vetro/court";

/** Takes the ball early and gives it back at once. Rallies are for others. */
export const player: Player = {
  play({ ball, me, stretch, volley, golden, random }) {
    const across = me.x > 0 ? -3.8 : 3.8;
    const x = random() < 0.65 ? across : -across * 0.6;

    if (ball.y > 1.85) return { shot: random() < 0.4 ? "remate" : "vibora", x, depth: 6.4, pace: 0.6 };
    if (volley) return { shot: "volea", x, depth: 5.8, pace: 0.5 };
    if (stretch > 0.8) return { shot: "globo", x: 0, depth: 8, pace: 0.5 };
    return { shot: "derecha", x, depth: 6.8, pace: golden ? 0.35 : 0.5 };
  },
};
