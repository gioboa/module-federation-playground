import { federation } from "@module-federation/vite";
import { defineConfig } from "vite";

const origin = (port) => "http://localhost:" + port;
const remote = (name, port, file) => ({
  name,
  type: "module",
  entry: origin(port) + "/" + file,
});
export function app(name, port, options) {
  const server = { port, strictPort: true, cors: true, origin: origin(port) };
  return defineConfig({
    base: name === "shell" ? "/" : server.origin + "/",
    server,
    preview: server,
    plugins: [federation({ name, dts: false, ...options })],
  });
}
export const remotes = {
  renderer: remote("renderer", 5174, "remoteEntry.js"),
  atlas: remote("atlas", 5175, "mf-manifest.json"),
};
