/** Where every part of the club is served. */
export const PORTS = {
  arena: 5700,
  stage: 5701,
  analyst: 5702,
  venues: 5703,
  galan: 5711,
  paquito: 5712,
  lebron: 5713,
  tapia: 5714,
  lampo: 5715,
  azzardo: 5716,
} as const;

export type App = keyof typeof PORTS;

export const origin = (app: App) => `http://localhost:${PORTS[app]}`;

export const MANIFESTS = {
  stage: `${origin("stage")}/mf-manifest.json`,
  analyst: `${origin("analyst")}/mf-manifest.json`,
  venues: `${origin("venues")}/mf-manifest.json`,
  galan: `${origin("galan")}/mf-manifest.json`,
  paquito: `${origin("paquito")}/mf-manifest.json`,
  lebron: `${origin("lebron")}/mf-manifest.json`,
  tapia: `${origin("tapia")}/players/tapia/mf-manifest.json`,
  lampo: `${origin("lampo")}/mf-manifest.json`,
  azzardo: `${origin("azzardo")}/mf-manifest.json`,
} as const;

export function serve(app: App) {
  return { port: PORTS[app], strictPort: true, cors: true, origin: origin(app) };
}

/** One match for the whole page: with a second copy the picture and the score would disagree. */
export const courtShare = { "@vetro/court": { singleton: true, import: false } } as const;

/** Remotes have no index.html, so the bundler needs an entry to start from. */
export function remoteBuild(input: string) {
  return { target: "esnext", rollupOptions: { input } };
}
