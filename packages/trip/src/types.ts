export type StationId =
  | "torino" | "milano" | "verona" | "venezia" | "genova" | "bologna"
  | "ancona" | "firenze" | "roma" | "napoli" | "bari";

export type CarId =
  | "ghiro" | "lepre" | "tasso" | "volpe" | "cervo" | "lince" | "bisonte" | "falco";

export type ExtraId = "driver" | "seat" | "chains" | "cover";

export interface Trip {
  from: StationId;
  to: StationId;
  car: CarId;
  paint: string;
  /** Local pickup date, YYYY-MM-DD. */
  day: string;
  /** Pickup hour, 0-23. */
  hour: number;
  days: number;
  extras: ExtraId[];
  /** Set once the booking is confirmed. Editing the trip clears it. */
  ticket: string | null;
}

/** What framework-agnostic remotes expose. Returns the unmount function. */
export type Mount = (element: HTMLElement) => () => void;
