import { federation } from "@module-federation/vite";

type Options = Parameters<typeof federation>[0];

/** Settings common to the Vite remotes. The delivery format is up to each one. */
export function unit(name: string, options: Partial<Options> = {}) {
  return federation({
    name,
    exposes: { "./module": "./src/module.ts" },
    dts: false,
    ...options,
    // The core holds the clock, so a private copy would run out of sync.
    // import: false makes the host the only provider.
    shared: { "@voltage/core": { singleton: true, import: false } },
  });
}

export function serve(port: number) {
  return { port, strictPort: true, cors: true, origin: `http://localhost:${port}` };
}

/** Remotes have no index.html, so the bundler needs an entry to start from. */
export function build(entry = "src/module.ts") {
  return { target: "esnext", rollupOptions: { input: entry } };
}
