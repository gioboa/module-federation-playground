import type { Player } from "@vetro/court";

/** Takes the net and stays there. High balls come back faster than they went up. */
export const player: Player = {
  play({ me, ball, rivals, stretch, volley, random }) {
    const [left, right] = rivals.map(({ x }) => x).sort((a, b) => a - b) as [number, number];
    // Between the two, when they leave enough room. Otherwise into a corner.
    const middle = right - left > 3.4;
    const corner = random() < 0.5 ? -3.5 : 3.5;
    const deep = rivals.every(({ z }) => z < -5.5);

    if (ball.y > 1.85) {
      if (me.z < 5 && random() < 0.45) return { shot: "remate", x: corner * 0.7, depth: 6, pace: 0.75 };
      return { shot: random() < 0.5 ? "vibora" : "bandeja", x: corner, depth: 7.6, pace: 0.5 };
    }
    if (stretch > 0.65) return { shot: "globo", x: corner * 0.6, depth: 8.2, pace: 0.35 };
    if (volley) return { shot: "volea", x: middle ? (left + right) / 2 : corner, depth: deep ? 7 : 5.4, pace: 0.45 };
    if (deep) return { shot: "derecha", x: middle ? 0 : corner, depth: 7.2, pace: 0.5 };
    return random() < 0.5 ? { shot: "chiquita", x: 0, depth: 3.6, pace: 0.4 } : { shot: "globo", x: corner * 0.8, depth: 8.2, pace: 0.35 };
  },
};
