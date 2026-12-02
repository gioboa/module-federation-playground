import "./report.css";
import { countShots, LABELS, type Rally, tape } from "@vetro/court";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { mount } from "./mount.tsx";

/** More dots than this say less, not more. The latest are kept. */
const MOST = 150;

type Landing = { x: number; z: number; id: string; team: 0 | 1; won: boolean; key: string };

/** Where every ball landed. All are turned around so that everybody plays from the bottom up. */
function landings(rallies: readonly Rally[]): Landing[] {
  return rallies.flatMap((rally) =>
    rally.contacts.flatMap((contact, i) => {
      const spot = contact.flight.touches.find(({ what }) => what === "floor");
      if (!spot || spot.at > contact.until + 0.001) return [];
      const team = contact.place < 2 ? 0 : 1;
      const side = team === 0 ? 1 : -1;
      const last = i === rally.contacts.length - 1;
      return [{
        x: spot.spot.x * side, z: spot.spot.z * side, id: contact.slot.id, team,
        won: last && rally.winner === team, key: `${rally.id}-${i}`,
      }];
    }),
  );
}
