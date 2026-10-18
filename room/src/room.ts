import { cinema, clock, HALL, seatIds } from "@controcampo/projector";
import {
  CanvasTexture, HemisphereLight, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Raycaster, RectAreaLight, Scene, SRGBColorSpace,
  Vector2, WebGLRenderer,
} from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { createCrane, fromSeat, matchPicture, wholeRoom } from "./camera.ts";
import { createGlow } from "./glow.ts";
import { createHall } from "./hall.ts";
import { createSeats } from "./seats.ts";

const calm = matchMedia("(prefers-reduced-motion: reduce)");

/**
 * Opens the auditorium in front of the page. The first image is the picture that is already there,
 * in the same place; then the camera backs away from the screen, until the room is all around it.
 */
export function enter(element: HTMLElement, from: DOMRect) {
  const { film, taken } = cinema.get();
  const picture = cinema.picture;
  if (!film || !picture) throw new Error("There is no film to show");

  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  const { domElement: canvas } = renderer;
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", touchAction: "none" });
  canvas.setAttribute("aria-hidden", "true");
  element.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(40, 1, 0.05, 60);
  const { screen } = HALL;
  const texture = new CanvasTexture(picture);
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = false;
  const sheet = new Mesh(new PlaneGeometry(screen.width, screen.height), new MeshBasicMaterial({ map: texture }));
  sheet.position.set(0, screen.bottom + screen.height / 2, 0);

  RectAreaLightUniformsLib.init();
  const beam = new RectAreaLight("#ffffff", 6, screen.width, screen.height);
  beam.position.copy(sheet.position).setZ(0.05);
  beam.lookAt(0, 2, 20);
  const lamps = new HemisphereLight("#fff1dd", "#4a4048", 2.4);
  const hall = createHall(film);
  const seats = createSeats(taken);
  scene.add(sheet, beam, lamps, hall.group, seats.group);
  const glow = createGlow();
