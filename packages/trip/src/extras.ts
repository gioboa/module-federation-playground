import type { ExtraId } from "./types.ts";

export interface Extra {
  id: ExtraId;
  name: string;
  detail: string;
  /** Cents per day. */
  rate: number;
}

export const EXTRAS: Record<ExtraId, Extra> = {
  driver: { id: "driver", name: "Second driver", detail: "Share the wheel", rate: 700 },
  seat: { id: "seat", name: "Child seat", detail: "Fitted before pickup", rate: 450 },
  chains: { id: "chains", name: "Snow chains", detail: "Required on some mountain roads", rate: 300 },
  cover: { id: "cover", name: "Zero excess", detail: "Nothing to pay after a scratch", rate: 1400 },
};

export const isExtra = (id: unknown): id is ExtraId =>
  typeof id === "string" && Object.hasOwn(EXTRAS, id);
