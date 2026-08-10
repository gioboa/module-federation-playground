/** Where every part of the game is served. */
export const PORTS = {
  stage: 5500,
  girandola: 5501,
  carillon: 5502,
  domino: 5503,
  orologio: 5504,
  specchio: 5505,
  hud: 5506,
  title: 5507,
  orchestra: 5508,
} as const;

export type App = keyof typeof PORTS;

export const origin = (app: App) => `http://localhost:${PORTS[app]}`;

export const MANIFESTS = {
  girandola: `${origin("girandola")}/mf-manifest.json`,
  carillon: `${origin("carillon")}/toys/mf-manifest.json`,
  domino: `${origin("domino")}/mf-manifest.json`,
  orologio: `${origin("orologio")}/mf-manifest.json`,
  specchio: `${origin("specchio")}/mf-manifest.json`,
  hud: `${origin("hud")}/mf-manifest.json`,
  title: `${origin("title")}/mf-manifest.json`,
  orchestra: `${origin("orchestra")}/mf-manifest.json`,
} as const;

export function serve(app: App) {
  return { port: PORTS[app], strictPort: true, cors: true, origin: origin(app) };
}

/** The game itself is state: a second copy would be a second game. */
export const arenaShare = { "@colossi/arena": { singleton: true, import: false } } as const;

/** Every giant is built from the Three.js of the stage, and never ships its own. */
export const toyShare = { ...arenaShare, three: { singleton: true, import: false } } as const;

/** Remotes have no index.html, so the bundler needs an entry to start from. */
export function remoteBuild(input: string) {
  return { target: "esnext", rollupOptions: { input } };
}
