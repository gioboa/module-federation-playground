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

function Map({ spots }: { spots: readonly Landing[] }) {
  const inside = spots.filter(({ x, z }) => Math.abs(x) < 5.4 && z > -10.4 && z < 0).slice(-MOST);
  return (
    <svg viewBox="-5.3 -10.3 10.6 10.9" role="img" aria-label={`${inside.length} balls on the other side of the net`}>
      <g fill="none" stroke="#fff" strokeWidth="0.06">
        <rect x="-5" y="-10" width="10" height="10" />
        <path d="M-5 -6.95H5M0 -7.15V0" />
      </g>
      <path d="M-5.2 0H5.2" stroke="#fff" strokeWidth="0.14" />
      {inside.map(({ x, z, won, key }) => (
        <circle key={key} cx={x} cy={z} r={won ? 0.22 : 0.13} fill={won ? "#e6f531" : "#fff"} opacity={won ? 1 : 0.5} />
      ))}
    </svg>
  );
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

function Report({ onReplay }: { onReplay: (time: number) => void }) {
  const version = useSyncExternalStore(tape.subscribe, () => tape.version);
  const [who, setWho] = useState("");
  const rallies = tape.match?.rallies ?? [];
  const tallies = useMemo(() => countShots(rallies).sort((a, b) => a.team - b.team || b.shots - a.shots), [version]);
  const all = useMemo(() => landings(rallies), [version]);
  const spots = who ? all.filter(({ id, team }) => `${team}:${id}` === who) : all;
  const winners = rallies
    .filter(({ winner, contacts }) => winner !== undefined && winner === (contacts.at(-1)!.place < 2 ? 0 : 1))
    .slice(-6)
    .reverse();

  useEffect(() => {
    if (who && !tallies.some(({ id, team }) => `${team}:${id}` === who)) setWho("");
  }, [who, tallies]);
