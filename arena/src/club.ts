import { loadRemote, registerRemotes } from "@module-federation/runtime";
import { type Card, type PlayerModule, readCard, type Slot } from "@vetro/court";

export type Member = { id: string; card: Card };

const addresses = new Map<string, string>();

/** Reads the card of a player from their manifest. None of their code is loaded yet. */
export async function findPlayer(address: string): Promise<Member> {
  const response = await fetch(address, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${address} answered ${response.status}`);
  const manifest: { name?: unknown } = await response.json();
  const { name } = manifest;
  const card = readCard(manifest);
  if (typeof name !== "string" || !card) throw new Error("There is no player at that address");
  const known = addresses.get(name);
  if (known && known !== address) throw new Error(`There is already a player called ${name}`);
  if (!known) registerRemotes([{ name, entry: address }]);
  addresses.set(name, address);
  return { id: name, card };
}

/** The players who answered, in the order of the list. */
export async function readClub() {
  const list: string[] = await fetch("/club.json").then((response) => response.json());
  const found = await Promise.allSettled(list.map(findPlayer));
  return found.flatMap((player) => {
    if (player.status === "fulfilled") return [player.value];
    console.error(player.reason);
    return [];
  });
}

/** Loads the code of a player, and they are ready to play. */
export async function callPlayer({ id, card }: Member): Promise<Slot> {
  const module = await loadRemote<PlayerModule>(`${id}/player`);
  if (typeof module?.player?.play !== "function") throw new Error(`${card.name} cannot play`);
  return { id, card, player: module.player };
}

/** Lives in the arena itself, for when there are fewer than four. */
export const sparring = (number: number): Slot => ({
  id: `sparring-${number}`,
  card: { name: "Sparring", hand: "right", style: "", built: "", skills: { speed: 0.6, power: 0.5, touch: 0.7 } },
  player: {
    play: ({ ball, stretch, random }) => ({
      shot: ball.y > 1.85 ? "bandeja" : stretch > 0.6 ? "globo" : "derecha", x: random() * 7 - 3.5, depth: 7.4, pace: 0.4,
    }),
  },
});

/** The first four who can be loaded. */
export async function firstFour(members: readonly Member[]) {
  const ready = await Promise.allSettled(members.slice(0, 4).map(callPlayer));
  return [0, 1, 2, 3].map((place) => {
    const player = ready[place];
    if (player?.status === "rejected") console.error(player.reason);
    return player?.status === "fulfilled" ? player.value : sparring(place);
  }) as [Slot, Slot, Slot, Slot];
}
