import { ease, HALL, placeOf, span } from "@controcampo/projector";
import { type PerspectiveCamera, Vector3 } from "three";

interface Shot {
  eye: Vector3;
  look: Vector3;
  /** Degrees from top to bottom. */
  open: number;
  /** How far the image moves up in the window, as a part of its height: a phone has the box office below it. */
  rise: number;
}

const above = (aspect: number) => (aspect < 1 ? 0.25 : 0);

const { screen } = HALL;
const CENTRE = new Vector3(0, screen.bottom + screen.height / 2, 0);
const FLAT = 40;

/** Stands where the screen covers exactly the place that the picture had on the page. */
export function matchPicture(from: { x: number; y: number; width: number; height: number }, width: number, height: number): Shot {
  const pixels = from.width / screen.width;
  const far = height / (2 * Math.tan((FLAT * Math.PI) / 360) * pixels);
  const x = -(from.x + from.width / 2 - width / 2) / pixels;
  const y = CENTRE.y + (from.y + from.height / 2 - height / 2) / pixels;
  // Looks straight ahead, so the screen stays a rectangle.
  return { eye: new Vector3(x, y, far), look: new Vector3(x, y, 0), open: FLAT, rise: 0 };
}
