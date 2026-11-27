import type { Camera as Shot, Vec } from "@vetro/court";
import { type PerspectiveCamera, Vector3 } from "three";

const OPENING = 4.2;

/** Decides where the camera is, and gets it there without anybody noticing the work. */
export function createDirector(camera: PerspectiveCamera, calm: boolean) {
  const spot = new Vector3(0, 27, 0.01);
  const aim = new Vector3(0, 0, 0);
  const toSpot = new Vector3();
  const toAim = new Vector3();
  const heading = new Vector3(0, 0, -1);
  const last = new Vector3();
  let clock = calm ? OPENING : 0;
  let shot: Shot | undefined;
  let ease = 2.2;

  /** Far enough for the whole width of the court, also on a phone. */
  const wide = () => Math.max(room, 0.62 + 0.89 / camera.aspect);
  let room = 1;

  function frame(wish: Shot, ball: Vec, over: number) {
    const far = wide();
    if (wish === "above") {
      const tall = Math.max(38 * room, 22 / camera.aspect);
      toSpot.set(0, tall, 0.01);
      toAim.set(0, 0, 0);
    } else if (wish === "glass") {
      // Through the back wall, at the height of the eyes.
      toSpot.set(-3 + ball.x * 0.1, 1.75, 14 * Math.min(1.4, far));
      toAim.set(ball.x * 0.35, 1.1 + ball.y * 0.1, ball.z * 0.3 - 3);
    } else if (wish === "ball") {
      toSpot.set(ball.x - heading.x * 3.4, Math.max(0.9, ball.y + 0.75), ball.z - heading.z * 3.4);
      toAim.set(ball.x + heading.x * 3, ball.y * 0.7 + 0.3, ball.z + heading.z * 3);
    } else {
      // On a tall screen from higher up, to fill it.
      const tall = camera.aspect < 0.8;
      toSpot.set(ball.x * 0.16, (tall ? 14 : 9.2) * far, (tall ? 14.5 : 18.4) * far);
      toAim.set(ball.x * 0.1, 0, far > 1.3 ? 0.4 : 0.9);
    }
    if (over > 0 && wish !== "above" && !calm) {
      // After the point, a slow walk around the drawing of the rally.
      const angle = 0.25 + over * 0.22;
      toSpot.set(Math.sin(angle) * 17 * far, 6.4 * far, Math.cos(angle) * 17 * far);
      toAim.set(0, 0.7, 0);
    }
  }

  return {
    /** How much further away to stand, because a part of the picture is covered. */
    set room(value: number) {
      room = value;
    },
    /** From 0 to 1 while the court is drawn, at the very beginning. */
    get opening() {
      return Math.min(1, clock / OPENING);
    },
    update(wish: Shot, ball: Vec, step: number, delta: number, over: number) {
      clock += delta;
      if (step > 0) {
        const moved = new Vector3(ball.x, ball.y, ball.z).sub(last).setY(0);
        if (moved.lengthSq() > 1e-5 && moved.length() < 2) heading.lerp(moved.normalize(), 1 - Math.exp(-step * 5)).normalize();
      }
      last.set(ball.x, ball.y, ball.z);
      frame(clock < OPENING * 0.55 && shot !== "above" ? "above" : wish, ball, over);
      if (wish !== shot) ease = 0;
      shot = wish;
      ease = Math.min(1, ease + delta * 0.7);
      const speed = (wish === "ball" ? 5.5 : over > 0 ? 1.1 : 2.4) * (0.25 + 0.75 * ease);
      const share = calm ? 1 : 1 - Math.exp(-delta * speed);
      spot.lerp(toSpot, share);
      aim.lerp(toAim, share);
      camera.position.copy(spot);
      // Straight down there is no "up", so the far side of the court is used.
      const steep = Math.hypot(spot.x - aim.x, spot.z - aim.z) < 0.5;
      camera.up.set(0, steep ? 0 : 1, steep ? -1 : 0);
      camera.lookAt(aim);
    },
  };
}
