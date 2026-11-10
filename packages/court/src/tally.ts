import type { Rally } from "./match.ts";
import type { ShotName } from "./shots.ts";
import type { Team } from "./dimensions.ts";

export type Tally = {
  id: string;
  name: string;
  team: Team;
  shots: number;
  winners: number;
  errors: number;
  fastest: number;
  byShot: Partial<Record<ShotName, number>>;
};

/** What every player did, also those who have left the court. */
export function countShots(rallies: readonly Rally[], until = Infinity): Tally[] {
  const tallies = new Map<string, Tally>();
  for (const rally of rallies) {
    for (const contact of rally.contacts) {
      if (contact.at > until) break;
      const { slot, shot, speed } = contact;
      const team: Team = contact.place < 2 ? 0 : 1;
      const key = `${team}:${slot.id}`;
      const tally = tallies.get(key) ?? { id: slot.id, name: slot.card.name, team, shots: 0, winners: 0, errors: 0, fastest: 0, byShot: {} };
      tallies.set(key, tally);
      tally.shots++;
      tally.byShot[shot] = (tally.byShot[shot] ?? 0) + 1;
      tally.fastest = Math.max(tally.fastest, speed);
      if (contact !== rally.contacts.at(-1) || rally.winner === undefined || rally.decided! > until) continue;
      if (rally.winner === team) tally.winners++;
      else tally.errors++;
    }
  }
  return [...tallies.values()];
}
