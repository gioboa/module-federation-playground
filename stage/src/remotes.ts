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

export async function findGiant(address: string): Promise<GiantSign & { id: string }> {
  const { name, manifest } = await register(address);
  const sign = readSign(manifest);
  if (!sign) throw new Error(`${name} is not a giant`);
  return { id: name, ...sign };
}

export async function load<T>(name: string, expose: string): Promise<T> {
  const module = await loadRemote<T>(`${name}/${expose}`);
  if (!module) throw new Error(`${name} has no ${expose}`);
  return module;
}

export async function loadFrom<T>(address: string, expose: string) {
  const { name } = await register(address);
  return load<T>(name, expose);
}
