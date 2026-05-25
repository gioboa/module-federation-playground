import { CanvasTexture, Group, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from "three";

/** The word painted on the asphalt. */
function lettering() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#fff";
  g.font = '800 210px Overpass, "Arial Narrow", sans-serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("CASELLO", 512, 138, 980);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** A parking bay: asphalt, white lines and lettering. */
export function createGround() {
  const group = new Group();
  const asphalt = new MeshStandardMaterial({ color: "#5b6163", roughness: 0.95 });
  const white = new MeshStandardMaterial({ color: "#f2f2ee", roughness: 0.85 });
  const text = new MeshStandardMaterial({ map: lettering(), transparent: true, roughness: 0.85 });
  const flat = (width: number, depth: number, material: MeshStandardMaterial, x: number, z: number, lift = 0.004) => {
    const mesh = new Mesh(new PlaneGeometry(width, depth), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, lift, z);
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  flat(90, 90, asphalt, 0, 0, 0);
  for (const z of [-4.8, -1.6, 1.6, 4.8]) flat(6.6, 0.12, white, 0, z);
  flat(0.12, 9.72, white, 3.3, 0);
  flat(2.6, 0.65, text, 0, 2.15, 0.006);
  return {
    group,
    dispose() {
      text.map?.dispose();
      for (const material of [asphalt, white, text]) material.dispose();
      group.traverse((node) => node instanceof Mesh && node.geometry.dispose());
    },
  };
}
