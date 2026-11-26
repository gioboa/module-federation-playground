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
