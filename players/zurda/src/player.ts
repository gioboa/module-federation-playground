import type { Player } from "@vetro/court";

/** Left-handed, and never to where you are: always the wider gap between a rival and a wall, or between the two. */
export const player: Player = {
  play({ ball, rivals, stretch, volley, random }) {
    const [left, right] = rivals.map(({ x }) => x).sort((a, b) => a - b) as [number, number];
    const gaps = [
      { x: (left - 4.4) / 2, width: left + 4.4 },
      { x: (left + right) / 2, width: right - left },
      { x: (right + 4.4) / 2, width: 4.4 - right },
    ].sort((a, b) => b.width - a.width);
    const { x } = gaps[random() < 0.6 ? 0 : 1]!;

    if (ball.y > 1.85) return { shot: "vibora", x, depth: 7.4, pace: 0.6 };
    if (volley) return { shot: "volea", x, depth: 6.4, pace: 0.5 };
    if (stretch > 0.7) return { shot: "globo", x: x * 0.7, depth: 8, pace: 0.4 };
    return { shot: "derecha", x, depth: 6.6, pace: 0.6 };
  },
};
