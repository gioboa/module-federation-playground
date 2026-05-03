import { atom } from "nanostores";
export function createLab(root) {
  const store = atom({ angle: 45, speed: 60, run: 0 });
  let session;
  function close() {
    if (!session) return;
    for (const dispose of session.cleanup) dispose();
    session = null;
    root.replaceChildren();
  }
  async function show(planet) {
    store.set({ ...store.get(), planet });
    if (session) return;
    const active = { cleanup: [] };
    session = active;
    root.textContent = "Preparing launch…";
    try {
      const modules = await Promise.all([
        import("controls/panel"),
        import("flight/plot"),
      ]);
      if (session !== active) return;
      if (modules.some((mod) => mod.atom !== atom))
        throw new Error("Expected one shared Nano Stores instance");
      root.replaceChildren();
      for (const mod of modules) {
        const node = document.createElement("div");
        root.append(node);
        active.cleanup.push(mod.mount(node, store));
      }
    } catch (error) {
      if (session !== active) return;
      close();
      console.error(error);
      root.textContent =
        "Lab unavailable. Reload to reconnect or return to Explorer.";
    }
  }
  return { show, close };
}
