import { findRoute, isStation, LEGS, STATIONS, trip, type Mount } from "@casello/trip";
import "./map.css";
import { Elm } from "./Main.elm";

/** The part of the trip that the map draws. Routing stays in the shared package. */
function view() {
  const { from, to, paint } = trip.get();
  const { legs, stops, km } = findRoute(from, to);
  return { from, to, paint, km, legs, stops };
}

export const mount: Mount = (element) => {
  // Elm replaces the node it is given, so it gets one of its own.
  const node = element.appendChild(document.createElement("div"));
  const app = Elm.Main.init({
    node,
    flags: {
      stations: Object.values(STATIONS),
      legs: LEGS,
      trip: view(),
      calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
      seed: Math.floor(Math.random() * 2 ** 31),
    },
  });
  app.ports.choose.subscribe(({ end, station }) => {
    if (isStation(station)) trip.plan({ [end]: station });
  });
  const unsubscribe = trip.subscribe(() => app.ports.tripChanged.send(view()));
  return () => {
    unsubscribe();
    // Elm cannot be unmounted. Without subscriptions it does no more work.
    app.ports.stop.send(null);
    element.replaceChildren();
  };
};
