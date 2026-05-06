import { loadRemote, registerRemotes } from "@module-federation/runtime";
import type { UnitFactory } from "@voltage/core";

export interface CatalogEntry {
  name: string;
  title: string;
  blurb: string;
  stack: string;
  entry: string;
  type: "module" | "var";
  size: "small" | "medium" | "large";
  color: string;
  ink: string;
}

const attempts = new Map<string, number>();

/** Fetches the list of units and registers them without loading any. */
export async function readCatalog(): Promise<CatalogEntry[]> {
  const response = await fetch("/rack.json");
  if (!response.ok) throw new Error(`rack.json returned ${response.status}`);
  const catalog: CatalogEntry[] = await response.json();
  registerRemotes(catalog.map(({ name, entry, type }) => ({ name, entry, type })));
  return catalog;
}

export async function loadFactory({ name, entry, type }: CatalogEntry): Promise<UnitFactory> {
  const failed = attempts.get(name);
  if (failed) {
    // Chrome remembers failed imports by URL, so a retry needs a fresh one.
    const url = new URL(entry);
    url.searchParams.set("retry", String(failed));
    registerRemotes([{ name, entry: url.href, type }], { force: true });
  }
  try {
    const module = await loadRemote<{ default: UnitFactory }>(`${name}/module`);
    if (!module) throw new Error(`${name} exposes no module`);
    attempts.delete(name);
    return module.default;
  } catch (error) {
    attempts.set(name, (failed ?? 0) + 1);
    throw error;
  }
}
