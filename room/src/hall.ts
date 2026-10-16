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

  box(width, 0.2, depth, 0, -0.1, depth / 2 - 0.3, carpet);
  box(width, height, 0.2, 0, height / 2, -0.32);
  box(width, height, 0.2, 0, height / 2, depth);
  box(width, 0.2, depth + 0.6, 0, height, depth / 2);
  for (const side of [-1, 1]) box(0.2, height, depth + 0.6, (side * width) / 2, height / 2, depth / 2);
  ROWS.forEach((row, i) => {
    if (i === 0) return;
    const { y, z } = placeOf(`${row}8`);
    const front = z - 0.62;
    box(width, y, depth - front, 0, y / 2, front + (depth - front) / 2, carpet);
  });
  // A black border around the screen.
  box(screen.width + 0.5, screen.height + 0.5, 0.1, 0, screen.bottom + screen.height / 2, -0.12, new MeshStandardMaterial({ color: "#060607", roughness: 1 }));

  const matrix = new Matrix4();
  const fins = 24;
  const slats = new InstancedMesh(new BoxGeometry(0.16, height - 1.5, 0.1), wood, fins * 2);
  for (let i = 0; i < fins * 2; i++) {
    const side = i % 2 ? 1 : -1;
    slats.setMatrixAt(i, matrix.makeTranslation(side * (width / 2 - 0.17), height / 2 + 0.5, 1.2 + Math.floor(i / 2) * 0.62));
  }
  group.add(slats);
