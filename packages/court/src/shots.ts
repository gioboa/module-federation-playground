export type ShotName =
  | "saque" | "derecha" | "reves" | "volea" | "globo" | "chiquita" | "dejada" | "bandeja" | "vibora" | "remate";

/** Padel speaks Spanish everywhere. */
export const LABELS: Record<ShotName, string> = {
  saque: "Saque",
  derecha: "Derecha",
  reves: "Revés",
  volea: "Volea",
  globo: "Globo",
  chiquita: "Chiquita",
  dejada: "Dejada",
  bandeja: "Bandeja",
  vibora: "Víbora",
  remate: "Remate",
};

export type Stroke = {
  /** Metres per second along the floor, at the slowest and the fastest. */
  speed: readonly [number, number];
  /** How much of its speed the ball keeps upwards, and along the floor, when it bounces. */
  bounce: number;
  skid: number;
  /** Sidespin: how fast the ball jumps to the side when it bounces, in metres per second. */
  kick?: number;
  /** How hard it is to place. */
  risk: number;
  overhead?: boolean;
};

export const STROKES: Record<ShotName, Stroke> = {
  saque: { speed: [8.5, 12], bounce: 0.7, skid: 0.74, kick: 0.7, risk: 0.55 },
  derecha: { speed: [10.5, 18], bounce: 0.74, skid: 0.76, risk: 0.85 },
  reves: { speed: [10, 16.5], bounce: 0.72, skid: 0.76, risk: 0.95 },
  volea: { speed: [9.5, 16.5], bounce: 0.68, skid: 0.8, risk: 0.85 },
  globo: { speed: [5.2, 8.5], bounce: 0.76, skid: 0.72, risk: 1 },
  chiquita: { speed: [7.5, 10], bounce: 0.68, skid: 0.72, risk: 0.75 },
  dejada: { speed: [5, 7.5], bounce: 0.58, skid: 0.55, risk: 1.1 },
  bandeja: { speed: [11, 16], bounce: 0.6, skid: 0.84, kick: 0.9, risk: 0.75, overhead: true },
  vibora: { speed: [13, 19], bounce: 0.58, skid: 0.88, kick: 2.6, risk: 1.05, overhead: true },
  remate: { speed: [18, 29], bounce: 0.94, skid: 0.92, risk: 1.25, overhead: true },
};

/** Below this height nobody can hit an overhead. */
export const OVERHEAD = 1.85;
