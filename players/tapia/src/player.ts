import type { Player } from "@vetro/court";
import { emptyCorner, isDeep } from "./reading.ts";

/** Soft to the feet of those at the net, short to those who wait at the back. */
export const player: Player = {
  play({ ball, me, rivals, stretch, volley, shots, random }) {
    const x = emptyCorner(rivals);

    if (ball.y > 1.85) return { shot: random() < 0.3 ? "vibora" : "bandeja", x, depth: 7.8, pace: 0.45 };
    if (stretch > 0.65) return { shot: "globo", x: x * 0.5, depth: 8.2, pace: 0.3 };
    if (rivals.every(isDeep)) {
      return me.z < 4.2 && shots > 5 && random() < 0.3
        ? { shot: "dejada", x, depth: 2.2, pace: 0.3 }
        : { shot: volley ? "volea" : "derecha", x, depth: 7.2, pace: 0.45 };
    }
    return random() < 0.55
      ? { shot: "chiquita", x: (rivals[0].x + rivals[1].x) / 2, depth: 3.4, pace: 0.4 }
      : { shot: "globo", x, depth: 8.2, pace: 0.3 };
  },
};
