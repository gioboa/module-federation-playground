/** Where every part of the cinema is served. */
export const PORTS = {
  foyer: 5600,
  meridiana: 5601,
  linea9: 5602,
  altamarea: 5603,
  contrappunto: 5604,
  polvere: 5605,
  room: 5606,
  boxoffice: 5607,
} as const;

export type App = keyof typeof PORTS;

export const origin = (app: App) => `http://localhost:${PORTS[app]}`;

export const MANIFESTS = {
  meridiana: `${origin("meridiana")}/mf-manifest.json`,
  linea9: `${origin("linea9")}/mf-manifest.json`,
  altamarea: `${origin("altamarea")}/films/altamarea/mf-manifest.json`,
  contrappunto: `${origin("contrappunto")}/mf-manifest.json`,
  polvere: `${origin("polvere")}/mf-manifest.json`,
  room: `${origin("room")}/mf-manifest.json`,
  boxoffice: `${origin("boxoffice")}/mf-manifest.json`,
} as const;

export function serve(app: App) {
  return { port: PORTS[app], strictPort: true, cors: true, origin: origin(app) };
}

/** One clock and one booking for the whole page: a second copy would run out of sync. */
export const projectorShare = { "@controcampo/projector": { singleton: true, import: false } } as const;

/** Remotes have no index.html, so the bundler needs an entry to start from. */
export function remoteBuild(input: string) {
  return { target: "esnext", rollupOptions: { input } };
}
