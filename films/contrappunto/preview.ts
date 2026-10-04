import { createReadStream } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { PORTS } from "../../addresses.ts";

const TYPES: Record<string, string> = { ".js": "text/javascript", ".json": "application/json", ".woff2": "font/woff2" };
const dist = join(import.meta.dirname, "dist");

// "rspack preview" ignores devServer.headers, and without CORS nobody could fetch the manifest.
createServer((request, response) => {
  const path = normalize(new URL(request.url ?? "/", "http://localhost").pathname);
  const file = createReadStream(join(dist, path));
  file.on("open", () => {
    response.writeHead(200, {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": TYPES[extname(path)] ?? "application/octet-stream",
    });
    file.pipe(response);
  });
  file.on("error", () => response.writeHead(404).end());
}).listen(PORTS.contrappunto);
