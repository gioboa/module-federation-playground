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
