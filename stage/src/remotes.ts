import { loadRemote, registerRemotes } from "@module-federation/runtime";
import type { GiantSign } from "@colossi/arena";
import { readSign } from "@colossi/arena/sign";

export interface Roster {
  giants: string[];
  /** Comes once all the others are beaten. */
  encore: string;
  hud: string;
  title: string;
  orchestra: string;
}

const known = new Map<string, string>();

/** Fetches a manifest and makes its remote available, without loading any of its code. */
async function register(address: string) {
  const response = await fetch(address, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${address} answered ${response.status}`);
  const manifest: { name?: unknown } = await response.json();
  const { name } = manifest;
  if (typeof name !== "string" || !name) throw new Error("That is not a federation manifest");
  const owner = known.get(name);
  if (owner && owner !== address) throw new Error(`There is already a ${name}`);
  if (!owner) registerRemotes([{ name, entry: address }]);
  known.set(name, address);
  return { name, manifest };
}
