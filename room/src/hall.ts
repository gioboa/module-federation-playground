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

  const lamps = new MeshBasicMaterial({ color: "#ffe9c9" });
  const bulbs = new InstancedMesh(new PlaneGeometry(0.9, 0.07).rotateX(Math.PI / 2), lamps, 24);
  for (let i = 0; i < 24; i++) bulbs.setMatrixAt(i, matrix.makeTranslation(((i % 4) - 1.5) * 3, height - 0.105, 2.4 + Math.floor(i / 4) * 2.3));
  group.add(bulbs);

  // Small lights on the steps of the aisle, which stay on in the dark.
  const guides = new InstancedMesh(new BoxGeometry(0.05, 0.03, 0.02), new MeshBasicMaterial({ color: "#ffb45c" }), (ROWS.length - 1) * 2);
  ROWS.slice(1).forEach((row, i) => {
    const { y, z } = placeOf(`${row}8`);
    [-0.36, 0.36].forEach((x, k) => guides.setMatrixAt(i * 2 + k, matrix.makeTranslation(x, y - 0.06, z - 0.635)));
  });
  group.add(guides);

  const bright = lamps.color.clone();
  return { group, dim: (house: number) => lamps.color.copy(bright).multiplyScalar(0.03 + house * 0.97) };
}
