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

function setUp(stall: Stall, place: HTMLElement, guest: boolean) {
  const stop = el("li", {}, el("button", { type: "button", onclick: () => walkTo(place) }, stall.sign.title));
  stop.style.setProperty("--awning", stall.sign.color);
  const packUp = () => {
    guests.remove(stall.address);
    place.remove();
    stop.remove();
    $("pitch-address").focus();
  };
  place.replaceChildren(putUp(stall, guest ? packUp : undefined));
  // Keep the stops in the order of the street, not of arrival.
  const position = [...street.querySelectorAll(".place")].indexOf(place);
  stop.dataset.position = String(position);
  const after = [...stops.children].find((other) => Number((other as HTMLElement).dataset.position) > position);
  stops.insertBefore(stop, after ?? null);
}

/** Somebody new asks for the empty pitch. */
async function invite(address: string) {
  const present = [...document.querySelectorAll<HTMLElement>(".place")];
  const stall = await findStall(address);
  if (document.getElementById(`stall-${stall.name}`)) throw new Error(`${stall.sign.title} is already on the street`);
  const place = el("div", { className: "place" });
  (present.at(-1) ?? $("houses")).after(place);
  setUp(stall, place, true);
  guests.add(address);
  walkTo(place);
}

function walkTo(place: HTMLElement) {
  place.scrollIntoView({ inline: "center", block: "nearest", behavior: calm.matches ? "auto" : "smooth" });
}

const calm = matchMedia("(prefers-reduced-motion: reduce)");

/** A mouse wheel walks along the street, once the page itself has nowhere left to scroll. */
export function walkWithWheel() {
  street.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey || event.deltaX !== 0) return;
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const left = event.deltaY > 0 ? scrollHeight - clientHeight - scrollTop : scrollTop;
      if (left > 1) return;
      event.preventDefault();
      street.scrollLeft += event.deltaY;
    },
    { passive: false },
  );
}
