import type { Player } from "@vetro/court";

/** The wall. Everything comes back, high and deep, until somebody else loses patience. */
export const player: Player = {
  play({ ball, rivals, stretch, volley, random }) {
    const atNet = (rivals[0].z + rivals[1].z) / 2 > -5;
    const corner = random() < 0.5 ? -3.6 : 3.6;

    if (ball.y > 1.85) return { shot: "bandeja", x: corner, depth: 8, pace: 0.35 };
    if (volley) return { shot: "volea", x: corner * 0.8, depth: 7.4, pace: 0.3 };
    if (stretch > 0.6 || atNet) return { shot: "globo", x: corner * 0.75, depth: 8.3, pace: 0.35 };
    return { shot: "derecha", x: corner * 0.7, depth: 7, pace: 0.35 };
  },
};
