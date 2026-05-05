import { createInstance } from "@module-federation/runtime";

const radio = createInstance({
  name: "radioReceiver",
  remotes: [],
  shareStrategy: "loaded-first",
});
const sources = [
  {
    name: "signal",
    type: "module",
    entry: "http://localhost:5178/radio/mf-manifest.json",
  },
  { name: "relay", type: "module", entry: "http://localhost:5179/relay.js" },
];
radio.registerRemotes(sources);

async function connect() {
  for (const source of sources) {
    let timeout;
    try {
      const module = await Promise.race([
        radio.loadRemote(source.name + "/clock"),
        new Promise((_, reject) => {
          timeout = setTimeout(() => reject(new Error("Signal timeout")), 4000);
        }),
      ]);
      const element = module?.default?.element;
      if (!element) throw new Error("Missing clock element");
      // Only the winner registers its constructor, even if a timed-out import finishes later.
      customElements.define("orbit-clock", element);
      return source.name;
    } catch (error) {
      console.warn("Cannot connect to " + source.name, error);
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error("All signal sources failed");
}
let connection;
export function receive() {
  return (connection ??= connect());
}
