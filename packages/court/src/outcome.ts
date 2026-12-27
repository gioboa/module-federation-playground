import type { Rally } from "./match.ts";

/** How a rally ended, in the words of somebody who comments on it. */
export function outcomeOf(rally: Rally): string {
  const last = rally.contacts.at(-1);
  if (!last || rally.decided === undefined) return "";
  const { flight, shot } = last;
  const serve = shot === "saque";
  switch (flight.verdict) {
    case "let":
      return "Let, the serve is repeated";
    case "out":
    case "net":
      if (serve) return rally.fault ? "Double fault" : "Fault";
      return flight.verdict === "out" ? "Out" : "Into the net";
    case "over":
      // Three metres of wall at the side, four at the back.
      return flight.exit === "side" ? "Por tres" : "Por cuatro";
    case "bounced":
      return serve ? "Ace" : flight.cord ? "Off the tape" : "Winner";
  }
}
