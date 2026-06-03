import { getInstance, loadRemote, registerRemotes } from "@module-federation/runtime";

const loading = new Map<string, Promise<unknown>>();
const failures = new Map<string, number>();

/** Loads an exposed module once. After a failure, the next call tries again. */
export function load<T>(id: string): Promise<T> {
  let module = loading.get(id);
  if (!module) {
    module = request(id);
    module.catch(() => loading.delete(id));
    loading.set(id, module);
  }
  return module as Promise<T>;
}

async function request(id: string) {
  const name = id.split("/")[0];
  const failed = failures.get(name) ?? 0;
  if (failed) refresh(name, failed);
  try {
    const module = await loadRemote(id);
    if (!module) throw new Error(`${id} is empty`);
    failures.delete(name);
    return module;
  } catch (error) {
    failures.set(name, failed + 1);
    throw error;
  }
}

/** Browsers remember a failed import by URL, so a retry needs a new one. */
function refresh(name: string, attempt: number) {
  const remote = getInstance()?.options.remotes.find((remote) => (remote.alias ?? remote.name) === name);
  if (!remote || !("entry" in remote)) return;
  const url = new URL(remote.entry);
  url.searchParams.set("retry", String(attempt));
  registerRemotes([{ ...remote, entry: url.href }], { force: true });
}
