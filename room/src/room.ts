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

  let ratio = Math.min(devicePixelRatio, 2);
  let size = { width: 1, height: 1 };
  function resize() {
    size = { width: element.clientWidth || innerWidth, height: element.clientHeight || innerHeight };
    renderer.setPixelRatio(ratio);
    renderer.setSize(size.width, size.height, false);
    camera.aspect = size.width / size.height;
    camera.updateProjectionMatrix();
  }
  resize();

  const crane = createCrane(camera, matchPicture(from, size.width, size.height));
  const quick = calm.matches ? 0.01 : 1;
  let time = 0;
  let house = 0;
  let drawn = picture.width;
  let sitting: string | undefined;
  let lean = { x: 0, y: 0 };
  const wish = { x: 0, y: 0 };

  function frame() {
    const { sitting: seat, ticket } = cinema.get();
    // Lights go down for whoever sits, and stay down for whoever has a ticket.
    house += ((seat || ticket ? 0.1 : arrived ? 1 : 0) - house) * 0.045;
    hall.dim(house);
    lamps.intensity = 0.1 + house * 2.3;
    glow.measure(picture);
    beam.color.copy(glow.color);
    beam.intensity = 7 - house * 2.5;
    if (picture!.width !== drawn) {
      // The film may change its detail, and a texture cannot change its size.
      drawn = picture!.width;
      texture.dispose();
    }
    texture.needsUpdate = true;
    const reach = seat ? 1 : 0.35;
    lean = { x: lean.x + (wish.x * reach - lean.x) * 0.06, y: lean.y + (wish.y * reach * 0.5 - lean.y) * 0.06 };
    crane.update(time, lean);
    renderer.render(scene, camera);
  }

  let arrived = false;
  let light!: () => void;
  const lit = new Promise<void>((resolve) => (light = resolve));
  let before = performance.now();
  let slow = 0;
  let shown = 0;
  renderer.setAnimationLoop((now) => {
    const step = Math.min(0.12, (now - before) / 1000);
    slow = slow * 0.95 + (step > 0.034 ? 0.05 : 0);
    before = now;
    time += step;
    if (slow > 0.8 && ratio > 0.4) {
      // Fewer pixels for computers that cannot keep up.
      ratio = Math.max(0.4, ratio * 0.7);
      slow = 0;
      resize();
    }
    frame();
    // The first image compiles the shaders. The page may go once the second one is there.
    if (++shown === 2) light();
  });

  const arriving = lit
    .then(() => new Promise((resolve) => setTimeout(resolve, 320 * quick)))
    .then(() => crane.move(wholeRoom(camera.aspect), 2.6 * quick, time, 0.4))
    .then(() => void (arrived = true));

  // ---- The visitor

  function follow() {
    const { film: shownFilm, chosen, pointed, sitting: seat } = cinema.get();
    if (shownFilm) seats.paint(shownFilm, chosen, pointed);
    if (!arrived || seat === sitting) return;
    sitting = seat;
    void crane.move(seat ? fromSeat(seat, camera.aspect) : wholeRoom(camera.aspect), 1.7 * quick, time, 0.55);
  }
  const leave = cinema.watch(follow);
  follow();
  void arriving.then(follow);

  const ray = new Raycaster();
  const point = new Vector2();
  function seatAt(event: PointerEvent) {
    if (!arrived || cinema.get().sitting) return;
    point.set((event.offsetX / size.width) * 2 - 1, 1 - (event.offsetY / size.height) * 2);
    ray.setFromCamera(point, camera);
    const [hit] = ray.intersectObject(seats.chairs);
    const id = hit?.instanceId === undefined ? undefined : seatIds[hit.instanceId];
    return id && !cinema.get().taken.includes(id) ? id : undefined;
  }
  canvas.addEventListener("pointermove", (event) => {
    wish.x = (event.offsetX / size.width) * 2 - 1;
    wish.y = (event.offsetY / size.height) * 2 - 1;
    const id = seatAt(event);
    cinema.point(id);
    canvas.style.cursor = id ? "pointer" : "";
  });
  canvas.addEventListener("pointerleave", () => cinema.point());
  canvas.addEventListener("click", (event) => {
    const id = seatAt(event as PointerEvent);
    if (id) cinema.toggle(id);
  });

  const resizing = new ResizeObserver(() => {
    resize();
    if (arrived) void crane.move(sitting ? fromSeat(sitting, camera.aspect) : wholeRoom(camera.aspect), 0.3 * quick, time);
  });
  resizing.observe(element);
  if (!calm.matches) clock.play();

  return {
    /** The auditorium covers the page. */
    lit,
    /** The camera has stopped. */
    arrived: arriving,
    close() {
      leave();
      resizing.disconnect();
      renderer.setAnimationLoop(null);
      scene.traverse((part) => {
        if (!(part instanceof Mesh)) return;
        part.geometry.dispose();
        part.material.dispose();
      });
      texture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
