import { Group, Mesh, MeshStandardMaterial, PlaneGeometry } from "three";

/** A kerbside stop: asphalt, a dashed bay and a pavement behind it. */
export function createGround() {
  const group = new Group();
  const asphalt = new MeshStandardMaterial({ color: "#6b6b78", roughness: 0.95 });
  const white = new MeshStandardMaterial({ color: "#f3f2f7", roughness: 0.85 });
  const pavement = new MeshStandardMaterial({ color: "#b9b6c6", roughness: 0.9 });
  const flat = (width: number, depth: number, material: MeshStandardMaterial, x: number, z: number, lift: number) => {
    const mesh = new Mesh(new PlaneGeometry(width, depth), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, lift, z);
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  flat(120, 120, asphalt, 0, 0, 0);
  flat(120, 40, pavement, 0, -23.4, 0.01);
  for (let x = -9; x <= 9; x += 1.2) flat(0.7, 0.13, white, x, 2.1, 0.005);
  return {
    group,
    dispose() {
      for (const material of [asphalt, white, pavement]) material.dispose();
      group.traverse((node) => node instanceof Mesh && node.geometry.dispose());
    },
  };
}
