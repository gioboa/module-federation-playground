import { type Film, HALL, placeOf, ROWS } from "@controcampo/projector";
import { BoxGeometry, Color, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from "three";

/** Walls, steps and lamps. Everything is a box, as in a good auditorium. */
export function createHall(film: Film) {
  const group = new Group();
  const { width, depth, height, screen } = HALL;
  // Dark walls that keep a little of the film's own colour.
  const shade = new Color("#1d1c20").lerp(new Color(film.ink), 0.22);
  const wall = new MeshStandardMaterial({ color: shade, roughness: 0.94 });
  const wood = new MeshStandardMaterial({ color: shade.clone().multiplyScalar(1.9), roughness: 0.8 });
  const carpet = new MeshStandardMaterial({ color: shade.clone().multiplyScalar(1.35), roughness: 1 });
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, material = wall) => {
    const mesh = new Mesh(new BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    group.add(mesh);
  };
