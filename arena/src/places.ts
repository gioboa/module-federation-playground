import { type VenueModule, view } from "@vetro/court";

/** Each place is an expose of its own, and is loaded the first time somebody goes there. */
const DOORS = {
  bay: { name: "Bay", open: () => import("venues/bay") },
  seville: { name: "Seville", open: () => import("venues/seville") },
  boca: { name: "Buenos Aires", open: () => import("venues/boca") },
  rio: { name: "Rio", open: () => import("venues/rio") },
  moon: { name: "Moon", open: () => import("venues/moon") },
} satisfies Record<string, { name: string; open: () => Promise<VenueModule> }>;

export type Place = keyof typeof DOORS;
export const PLACES = Object.entries(DOORS).map(([id, { name }]) => ({ id: id as Place, name }));
export const nameOf = (place: Place) => DOORS[place].name;
export const isPlace = (id: string | null): id is Place => id !== null && Object.hasOwn(DOORS, id);

let wish = 0;

/** Goes to a place, with the turf that suits it. Returns false when somebody has chosen another one meanwhile. */
export async function goTo(place: Place) {
  const mine = ++wish;
  const { venue } = await DOORS[place].open();
  if (mine !== wish) return false;
  view.set({ venue, surface: venue.turf });
  return true;
}
