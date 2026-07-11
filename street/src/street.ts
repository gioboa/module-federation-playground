import { findStall, type Stall } from "./directory.ts";
import { $, el } from "./dom.ts";
import { deserted, putUp } from "./stall.ts";
import { emptyPitch } from "./pitch.ts";
import { guests } from "./guests.ts";

const street = $("street");
const stops = $("stops");

/** Fills the street in the order of the directory, however fast each stall answers. */
export async function openStreet() {
  // The directory can be unreachable, and the empty pitch still works.
  const regulars = await fetch("/market.json")
    .then((response) => response.json() as Promise<string[]>)
    .catch((error) => (console.error(error), []));
  const places = [
    ...regulars.map((address) => ({ address, guest: false })),
    ...guests.list().map((address) => ({ address, guest: true })),
  ].map((one) => ({ ...one, place: el("div", { className: "place" }) }));
  // Every place is marked out at once, so nothing moves when the stalls arrive.
  street.append(...places.map(({ place }) => place), emptyPitch(invite));
  await Promise.all(
    places.map(async ({ address, guest, place }) => {
      try {
        setUp(await findStall(address), place, guest);
      } catch (error) {
        console.error(error);
        place.append(deserted(address, async () => setUp(await findStall(address), place, guest)));
      }
    }),
  );
}
