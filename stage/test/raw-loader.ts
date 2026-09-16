import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

/** Lets Node import "file?raw", as Vite does. */
registerHooks({
  load(url, context, next) {
    if (!url.endsWith("?raw")) return next(url, context);
    const source = `export default ${JSON.stringify(readFileSync(fileURLToPath(url.slice(0, -4)), "utf8"))}`;
    return { format: "module", source, shortCircuit: true };
  },
});
