import { KINDS, type KindId } from "@passaggio/ride";
import { Group, Mesh } from "three";
import { createBody } from "./body.ts";
import { createCabin } from "./cabin.ts";
import { createCockpit } from "./cockpit.ts";
import { createDetails } from "./details.ts";
import { createLamps } from "./lamps.ts";
import { createMaterials } from "./materials.ts";
import { createWheels } from "./wheels.ts";

/** Builds a car from its dimensions. There are no model files. */
export function createCar(id: KindId, paint: string) {
  const { shape } = KINDS[id];
  const materials = createMaterials(paint);
  const lamps = createLamps(shape, materials);
  const group = new Group();
  group.add(
    createBody(shape, materials),
    shape.open ? createCockpit(shape, materials) : createCabin(shape, materials),
    createWheels(shape, materials),
    createDetails(shape, materials),
    lamps.group,
  );
  return {
    group,
    paint: materials.paint.color,
    setNight: lamps.setNight,
    dispose() {
      group.traverse((node) => node instanceof Mesh && node.geometry.dispose());
      for (const material of Object.values(materials)) material.dispose();
    },
  };
}

export type CarModel = ReturnType<typeof createCar>;
