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
