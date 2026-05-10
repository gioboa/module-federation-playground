import type { StationId } from "./types.ts";

export interface Station {
  id: StationId;
  name: string;
  /** Position on the schematic map, in map units. */
  x: number;
  y: number;
}

export const STATIONS: Record<StationId, Station> = {
  torino: { id: "torino", name: "Torino", x: 90, y: 150 },
  milano: { id: "milano", name: "Milano", x: 230, y: 110 },
  verona: { id: "verona", name: "Verona", x: 390, y: 110 },
  venezia: { id: "venezia", name: "Venezia", x: 530, y: 110 },
  genova: { id: "genova", name: "Genova", x: 190, y: 250 },
  bologna: { id: "bologna", name: "Bologna", x: 410, y: 250 },
  ancona: { id: "ancona", name: "Ancona", x: 600, y: 360 },
  firenze: { id: "firenze", name: "Firenze", x: 390, y: 350 },
  roma: { id: "roma", name: "Roma", x: 490, y: 500 },
  napoli: { id: "napoli", name: "Napoli", x: 630, y: 590 },
  bari: { id: "bari", name: "Bari", x: 830, y: 540 },
};

export const isStation = (id: unknown): id is StationId =>
  typeof id === "string" && Object.hasOwn(STATIONS, id);
