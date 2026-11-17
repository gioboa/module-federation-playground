import { createReadStream } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { type App, PORTS } from "./addresses.ts";

const TYPES: Record<string, string> = { ".js": "text/javascript", ".json": "application/json" };
const app = process.argv[2] as App;
const dist = join(process.cwd(), "dist");

/** Serves the build of an app that is not made with Vite, with the CORS header that a federation remote needs. */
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
  file.on("error", () => {
    if (!response.headersSent) response.writeHead(404);
    response.end();
  });
}).listen(PORTS[app]);
