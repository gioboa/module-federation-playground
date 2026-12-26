import { BoxGeometry, type BufferGeometry, CylinderGeometry, Group, type Material, Mesh, MeshBasicMaterial, MeshLambertMaterial } from "three";

/** Four lamps that belong to the court, wherever it is. */
export function createLamps() {
  const group = new Group();
  const dark = new MeshLambertMaterial({ color: "#141b2e" });
  const add = (shape: BufferGeometry, material: Material, x: number, y: number, z: number) => {
    const part = new Mesh(shape, material);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  const light = new MeshBasicMaterial({ color: "#fff6dc" });
  for (const side of [-1, 1]) {
    for (const z of [-7.5, 7.5]) {
      add(new CylinderGeometry(0.05, 0.08, 6.6, 8), dark, side * 6.6, 3.3, z);
      add(new BoxGeometry(1.1, 0.07, 0.07), dark, side * 6.1, 6.6, z);
      const lamp = add(new BoxGeometry(0.34, 0.1, 0.8), dark, side * 5.5, 6.58, z);
      lamp.rotation.z = side * 0.25;
      const glow = add(new BoxGeometry(0.28, 0.03, 0.72), light, side * 5.49, 6.52, z);
      glow.rotation.z = side * 0.25;
    }
  }
  return group;
}
