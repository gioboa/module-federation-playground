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

  return (
    <div className="vetro-report">
      <table>
        <thead>
          <tr><th scope="col">Player</th><th scope="col">Shots</th><th scope="col">Winners</th><th scope="col">Errors</th><th scope="col">Fastest</th></tr>
        </thead>
        <tbody>
          {tallies.map(({ id, team, name, shots, winners, errors, fastest }) => (
            <tr key={`${team}:${id}`} data-team={team}>
              <th scope="row"><i className="pair" />{name}</th>
              <td>{shots}</td><td>{winners}</td><td>{errors}</td><td>{Math.round(fastest)} km/h</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="vetro-map">
        <section>
          <h3>Where the ball lands</h3>
          <select aria-label="Balls of" value={who} onChange={(event) => setWho(event.target.value)}>
            <option value="">Everybody</option>
            {tallies.map(({ id, team, name }) => <option key={`${team}:${id}`} value={`${team}:${id}`}>{name}</option>)}
          </select>
          <Map spots={spots} />
        </section>
        <section>
          <h3>Latest winners</h3>
          {winners.length === 0 && <p>None yet. The next one will be here to watch again.</p>}
          <ul className="vetro-winners">
            {winners.map((rally) => {
              const { slot, shot } = rally.contacts.at(-1)!;
              return (
                <li key={rally.id}>
                  <button type="button" onClick={() => onReplay(rally.toss[0]!.start)} aria-label={`Watch the ${LABELS[shot]} by ${slot.card.name} at ${clock(rally.decided!)}`}>
                    <span><b>{slot.card.name}</b> {LABELS[shot]}</span>
                    <span>{rally.contacts.length} shots, {clock(rally.decided!)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}

export const mountReport = (host: HTMLElement, onReplay: (time: number) => void) => mount(host, <Report onReplay={onReplay} />);
