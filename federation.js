const plugin = process.env.ORBIT_LOCAL
  ? new URL("../mf-vite/lib/index.js", import.meta.url).href
  : "@module-federation/vite";
const { federation } = await import(plugin);
export const shared = { nanostores: { singleton: true } };
export const consume = { nanostores: { singleton: true, import: false } };
import { defineConfig } from "vite";

const origin = (port) => "http://localhost:" + port;
const remote = (name, port, file) => ({
  name,
  type: "module",
  entry: origin(port) + "/" + file,
});
export function app(name, port, options, plugins = [], base = "/") {
  const server = { port, strictPort: true, cors: true, origin: origin(port) };
  return defineConfig({
    base: name === "shell" ? "/" : server.origin + base,
    cacheDir: "../node_modules/.vite/" + name,
    server,
    preview: server,
    plugins: [...plugins, federation({ name, dts: false, ...options })],
  });
}
export const remotes = {
  controls: remote("controls", 5176, "remoteEntry.js"),
  flight: remote("flight", 5177, "flight/mf-manifest.json"),
  renderer: remote("renderer", 5174, "remoteEntry.js"),
  atlas: remote("atlas", 5175, "mf-manifest.json"),
};
