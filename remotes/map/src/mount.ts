import { HEIGHT, isJunction, JUNCTIONS, PLACES, ride, STREETS, WIDTH, type Mount } from "@passaggio/ride";
import "./map.css";
import { Elm } from "./Main.elm";
import { blocks, outskirts, park, river } from "./scenery.ts";
import { view } from "./view.ts";

export const mount: Mount = (element) => {
  // Elm replaces the node it is given, so it gets one of its own.
  const node = element.appendChild(document.createElement("div"));
  const app = Elm.Main.init({
    node,
    flags: {
      city: {
        width: WIDTH,
        height: HEIGHT,
        junctions: JUNCTIONS,
        streets: STREETS,
        places: PLACES,
        blocks: blocks(),
        park: park(),
        river: river(),
        outskirts: outskirts(),
      },
      ride: view(),
      now: Date.now(),
      calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
      seed: Math.floor(Math.random() * 2 ** 31),
    },
  });
  // A tap sets the destination first. Later taps move it.
  app.ports.tapped.subscribe((junction) => {
    if (isJunction(junction)) ride.setEnd("dropoff", junction);
  });
  const unsubscribe = ride.subscribe(() => app.ports.rideChanged.send(view()));
  return () => {
    unsubscribe();
    // Elm cannot be unmounted. Without subscriptions it does no more work.
    app.ports.stop.send(null);
    element.replaceChildren();
  };
};
