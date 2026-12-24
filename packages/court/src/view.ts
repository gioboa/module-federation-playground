import type { Venue } from "./venue.ts";

/** The three colours that padel turf really comes in. */
export const SURFACES = { blue: "#2350c8", clay: "#b9492b", green: "#17694c" } as const;
export type Surface = keyof typeof SURFACES;

export const CAMERAS = { court: "Court", ball: "Ball", glass: "Glass", above: "Above" } as const;
export type Camera = keyof typeof CAMERAS;

/** How the court is looked at. */
export class View {
  camera: Camera = "court";
  surface: Surface = "blue";
  /** The drawings of the coach: rings, runs and gaps. */
  tactics = true;
  /** The place around the court. The arena loads it, the stage builds it. */
  venue: Venue | undefined;
  private listeners = new Set<() => void>();

  set(change: Partial<Pick<View, "camera" | "surface" | "tactics" | "venue">>) {
    Object.assign(this, change);
    for (const listener of this.listeners) listener();
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
}

export const view = new View();
