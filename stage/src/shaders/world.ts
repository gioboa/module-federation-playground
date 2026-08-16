import { Color } from "three";
import type { World } from "@colossi/arena";

/** Colours of the old and the new world. A circle of the new one grows over the old. */
export const worldUniforms = {
  uTime: { value: 0 },
  uBeat: { value: 0 },
  uWipe: { value: 100 },
  uSkyTop: { value: [new Color(), new Color()] },
  uSkyLow: { value: [new Color(), new Color()] },
  uFloor: { value: [new Color(), new Color()] },
  uLine: { value: [new Color(), new Color()] },
};

export function changeWorld(world: World) {
  const colors = [
    [worldUniforms.uSkyTop, world.skyTop],
    [worldUniforms.uSkyLow, world.skyLow],
    [worldUniforms.uFloor, world.floor],
    [worldUniforms.uLine, world.line],
  ] as const;
  for (const [uniform, color] of colors) {
    uniform.value[0].copy(uniform.value[1]);
    uniform.value[1].set(color);
  }
  worldUniforms.uWipe.value = 0;
}

export const worldGLSL = /* glsl */ `
  uniform float uTime;
  uniform float uBeat;
  uniform float uWipe;
  uniform vec3 uSkyTop[2];
  uniform vec3 uSkyLow[2];
  uniform vec3 uFloor[2];
  uniform vec3 uLine[2];

  // 1 where the new world has arrived, with an edge that wobbles.
  float arrived(float far, float angle) {
    float edge = uWipe + 0.5 * sin(angle * 7.0 + uTime * 5.0) + 0.3 * sin(angle * 13.0 - uTime * 7.0);
    return step(far, edge);
  }
`;
