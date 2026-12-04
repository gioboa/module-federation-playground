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
