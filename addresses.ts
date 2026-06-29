/** Where every app of the market is served. */
export const PORTS = {
  street: 5400,
  terra: 5401,
  lume: 5402,
  solco: 5403,
  frutta: 5404,
  fiori: 5405,
  offers: 5406,
  cassa: 5407,
} as const;

export type App = keyof typeof PORTS;

export const origin = (app: App) => `http://localhost:${PORTS[app]}`;

/** The manifest is the only thing the street knows about a stall. */
export const MANIFESTS = {
  terra: `${origin("terra")}/mf-manifest.json`,
  lume: `${origin("lume")}/lume/mf-manifest.json`,
  solco: `${origin("solco")}/mf-manifest.json`,
  frutta: `${origin("frutta")}/mf-manifest.json`,
  fiori: `${origin("fiori")}/mf-manifest.json`,
  offers: `${origin("offers")}/mf-manifest.json`,
  cassa: `${origin("cassa")}/mf-manifest.json`,
} as const;

export function serve(app: App) {
  return { port: PORTS[app], strictPort: true, cors: true, origin: origin(app) };
}

/** Basket and clock are state: a second copy would be a second basket. */
export const marketShare = { "@bancarelle/market": { singleton: true, import: false } } as const;

/** Remotes have no index.html, so the bundler needs an entry to start from. */
export function remoteBuild(input: string) {
  return { target: "esnext", rollupOptions: { input } };
}
