import { driverOf, KINDS, ride, type KindId } from "@passaggio/ride";
import m from "mithril";
import { Stage } from "./stage.ts";

const PAINTS: Record<KindId, string> = {
  piccolo: "#f2c230",
  elettrico: "#d9dde0",
  aperto: "#ff5a36",
  grande: "#efe7d6",
};

/** The chosen kind of car, then the actual car of the driver. */
const Vehicle: m.Component = {
  view() {
    const { kind, trip } = ride.get();
    const matched = trip && ride.phase() !== "searching";
    const paint = matched ? driverOf(trip).paint : PAINTS[kind];
    return m(Stage, { car: kind, paint, hour: new Date().getHours(), label: KINDS[kind].name });
  },
};

export default Vehicle;
