import { MeshPhysicalMaterial, MeshStandardMaterial } from "three";

export function createMaterials(paint: string) {
  return {
    paint: new MeshPhysicalMaterial({
      color: paint, metalness: 0.25, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.08,
    }),
    glass: new MeshPhysicalMaterial({ color: "#10181a", metalness: 0.2, roughness: 0.06, clearcoat: 1 }),
    clear: new MeshPhysicalMaterial({
      color: "#9fb4b8", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.38,
    }),
    trim: new MeshStandardMaterial({ color: "#191c1d", roughness: 0.75 }),
    tyre: new MeshStandardMaterial({ color: "#16181a", roughness: 0.92 }),
    rim: new MeshStandardMaterial({ color: "#c9ced1", metalness: 0.85, roughness: 0.28 }),
    leather: new MeshStandardMaterial({ color: "#8a4b2c", roughness: 0.7 }),
    head: new MeshStandardMaterial({ color: "#f4f6f5", emissive: "#fff1cf", emissiveIntensity: 0.3 }),
    tail: new MeshStandardMaterial({ color: "#8f1410", emissive: "#ff2a1c", emissiveIntensity: 0.3 }),
  };
}

export type Materials = ReturnType<typeof createMaterials>;
