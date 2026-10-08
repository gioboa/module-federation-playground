import { loadRemote, registerRemotes } from "@module-federation/runtime";
import type { Film, TitlesModule } from "@controcampo/projector";
import { readCredits } from "@controcampo/projector/credits";

/** Times of the day, for each film on the programme. */
export const times = new Map<string, readonly string[]>();
const known = new Map<string, string>();

/** Reads the manifest of a film and makes its code available, without loading it. */
export async function findFilm(address: string, daily: readonly string[] = ["21:00"]): Promise<Film> {
  const response = await fetch(address, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${address} answered ${response.status}`);
  const manifest: { name?: unknown } = await response.json();
  const { name } = manifest;
  const credits = readCredits(manifest);
  if (typeof name !== "string" || !credits) throw new Error("There is no film at that address");
  const owner = known.get(name);
  if (owner && owner !== address) throw new Error(`There is already a film called ${name}`);
  if (!owner) registerRemotes([{ name, entry: address }]);
  known.set(name, address);
  times.set(name, daily);
  return { id: name, ...credits };
}
