/** Where every part of the club is served. */
export const PORTS = {
  arena: 5700,
  stage: 5701,
  analyst: 5702,
  muro: 5711,
  zurda: 5712,
  cannone: 5713,
  volpe: 5714,
  lampo: 5715,
  azzardo: 5716,
} as const;

export type App = keyof typeof PORTS;

export const origin = (app: App) => `http://localhost:${PORTS[app]}`;
