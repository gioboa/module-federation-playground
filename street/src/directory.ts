import { loadRemote, registerRemotes } from "@module-federation/runtime";
import type { StallModule, StallSign } from "@bancarelle/market";
import { readSign } from "@bancarelle/market/sign";

export interface Stall {
  name: string;
  address: string;
  sign: StallSign;
}

const known = new Map<string, string>();

/** Fetches a manifest and makes its remote available, without loading any of its code. */
async function register(address: string) {
  const response = await fetch(address, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`${address} answered ${response.status}`);
  const manifest: { name?: unknown } = await response.json();
  const { name } = manifest;
  if (typeof name !== "string" || !name) throw new Error(`${address} is not a federation manifest`);
  const owner = known.get(name);
  if (owner && owner !== address) throw new Error(`There is already a stall called ${name}`);
  if (!owner) registerRemotes([{ name, entry: address }]);
  known.set(name, address);
  return { name, manifest };
}

export async function findStall(address: string): Promise<Stall> {
  const { name, manifest } = await register(address);
  const sign = readSign(manifest);
  if (!sign) throw new Error(`${name} has no stall to put up`);
  return { name, address, sign };
}

export async function loadStall(name: string, expose = "./stall"): Promise<StallModule> {
  const module = await loadRemote<StallModule>(`${name}/${expose.replace(/^\.\//, "")}`);
  if (typeof module?.mount !== "function") throw new Error(`${name} does not export mount()`);
  return module;
}

/** Remotes without a sign, such as the till. */
export async function loadService(address: string, expose: string) {
  const { name } = await register(address);
  return loadStall(name, expose);
}
