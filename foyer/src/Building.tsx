import { cinema, type Show } from "@controcampo/projector";
import { useEffect, useRef, useState } from "react";

/** Loading starts when a visitor comes near the showtimes. */
export const rooms = () => Promise.all([import("room/room"), import("boxoffice/booking")]);

interface Props {
  show: Show;
  from: DOMRect;
  onDark(dark: boolean): void;
}
