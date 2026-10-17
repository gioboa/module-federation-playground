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

/** From the last row, with all the seats in view. Narrow windows get a wider lens. */
export function wholeRoom(aspect: number): Shot {
  const open = Math.min(92, Math.max(50, (Math.atan(0.72 / aspect) * 360) / Math.PI));
  return { eye: new Vector3(0, 6.5, HALL.depth - 0.4), look: new Vector3(0, aspect < 1 ? 1.5 : 0.9, 4.4), open, rise: above(aspect) };
}

export function fromSeat(id: string, aspect: number): Shot {
  const { x, y, z } = placeOf(id);
  const open = Math.min(80, Math.max(50, (Math.atan(0.62 / aspect) * 360) / Math.PI));
  // On wide windows below the middle of the screen, because the box office covers the lower part of the window.
  return { eye: new Vector3(x, y + 1.18, z - 0.12), look: new Vector3(x * 0.25, CENTRE.y - (aspect < 1 ? 0 : 0.75), 0), open, rise: above(aspect) };
}

/** Moves between shots, along an arc, without ever jumping. */
export function createCrane(camera: PerspectiveCamera, start: Shot) {
  let [from, to] = [start, start];
  const now: Shot = { eye: start.eye.clone(), look: start.look.clone(), open: start.open, rise: start.rise };
  let began = 0;
  let long = 0;
  let lift = 0;
  let done: (() => void) | undefined;

  return {
    move(shot: Shot, seconds: number, time: number, up = 0) {
      done?.();
      from = { eye: now.eye.clone(), look: now.look.clone(), open: now.open, rise: now.rise };
      to = shot;
      began = time;
      long = seconds;
      lift = up;
      return new Promise<void>((resolve) => (done = resolve));
    },
    /** `lean` turns the head a little, from -1 to 1. */
    update(time: number, lean: { x: number; y: number }) {
      const part = long ? span(time, began, began + long) : 1;
      const eased = ease.both(part);
      now.eye.lerpVectors(from.eye, to.eye, eased);
      now.eye.y += Math.sin(eased * Math.PI) * lift;
      now.look.lerpVectors(from.look, to.look, eased);
      now.open = from.open + (to.open - from.open) * eased;
      camera.position.copy(now.eye);
      camera.lookAt(now.look.x + lean.x * eased, now.look.y - lean.y * eased, now.look.z);
      now.rise = from.rise + (to.rise - from.rise) * eased;
      camera.fov = now.open;
      // Also updates the projection. The unit of the window does not matter, only its shape.
      camera.setViewOffset(camera.aspect, 1, 0, now.rise, camera.aspect, 1);
      if (part === 1 && done) {
        done();
        done = undefined;
      }
    },
  };
}
