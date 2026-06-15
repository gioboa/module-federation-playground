/** Every app of the project, and how its entry is delivered. */
export const PORTS = {
  shell: 5300,
  garage: 5301,
  map: 5302,
  pricing: 5303,
  panel: 5304,
  receipt: 5305,
  canary: 5306,
} as const;

export const origin = (app: keyof typeof PORTS) => `http://localhost:${PORTS[app]}`;

export function serve(app: keyof typeof PORTS) {
  return { port: PORTS[app], strictPort: true, cors: true, origin: origin(app) };
}

const esm = (name: string, entry: string) => ({ type: "module", name, entry });

export const pricing = esm("pricing", `${origin("pricing")}/mf-manifest.json`);

export const remotes = {
  garage: esm("garage", `${origin("garage")}/remoteEntry.js`),
  map: esm("map", `${origin("map")}/city/mf-manifest.json`),
  panel: esm("panel", `${origin("panel")}/mf-manifest.json`),
  pricing,
  passaggio_receipt: {
    type: "var",
    name: "passaggio_receipt",
    entry: `${origin("receipt")}/remoteEntry.js`,
    entryGlobalName: "passaggio_receipt",
  },
};

/** The ride store is state: a second copy would be a second ride. */
export const hostOnly = { "@passaggio/ride": { singleton: true, import: false } } as const;

/** Remotes have no index.html, so the bundler needs an entry to start from. */
export function remoteBuild(input: string) {
  return { target: "esnext", rollupOptions: { input } };
}
