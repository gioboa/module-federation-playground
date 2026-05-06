import type { State } from "@voltage/core";

export interface PatchUnit {
  id: string;
  type: string;
  state: State;
}

export interface Cable {
  from: string; // "unit.jack"
  to: string;
}

export interface Patch {
  bpm: number;
  swing: number;
  units: PatchUnit[];
  cables: Cable[];
}

/** The master output is part of the host and always present. */
export const OUTPUT = "out";

const units = (...types: string[]) => types.map((type) => ({ id: type, type, state: {} }));
const cables = (...pairs: string[]) =>
  pairs.map((pair) => {
    const [from, to] = pair.split(" > ");
    return { from, to };
  });

export const PATCHES: Record<string, Patch> = {
  "Night shift": {
    bpm: 112,
    swing: 0.12,
    units: units("steps", "voice", "echo", "drums", "chaos", "voltage_scope"),
    cables: cables(
      "steps.pitch > voice.pitch",
      "steps.gate > voice.gate",
      "chaos.x > voice.cutoff",
      "voice.out > echo.in",
      "echo.out > voltage_scope.in",
      "drums.mix > voltage_scope.in",
      "drums.kick > voltage_scope.flash",
      "voltage_scope.thru > out.in",
    ),
  },
  "Strange weather": {
    bpm: 74,
    swing: 0,
    units: [
      { id: "chaos", type: "chaos", state: { speed: 0.4, rho: 32 } },
      { id: "voice", type: "voice", state: { wave: "triangle", octave: -1, cutoff: 380, detune: 22, resonance: 11 } },
      { id: "voice2", type: "voice", state: { wave: "square", cutoff: 240, sub: 0, resonance: 14, decay: 0.7 } },
      { id: "echo", type: "echo", state: { division: "3/8", tone: 0.7, feedback: 0.82, mix: 0.7 } },
      { id: "voltage_scope", type: "voltage_scope", state: { folds: 9 } },
    ],
    cables: cables(
      "chaos.x > voice.pitch",
      "chaos.z > voice.gate",
      "chaos.y > voice.cutoff",
      "chaos.z > voice2.pitch",
      "chaos.y > voice2.gate",
      "chaos.x > voice2.cutoff",
      "voice.out > echo.in",
      "voice2.out > echo.in",
      "echo.out > voltage_scope.in",
      "voltage_scope.thru > out.in",
    ),
  },
  "Empty rack": { bpm: 112, swing: 0, units: [], cables: [] },
};

export function encode(patch: Patch) {
  const bytes = new TextEncoder().encode(JSON.stringify(patch));
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

/** Decodes a shared link. Returns undefined for anything that is not a patch. */
export function decode(text: string, types: Set<string>): Patch | undefined {
  try {
    const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
    const raw = JSON.parse(
      new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))),
    );
    const ids = new Set<string>([OUTPUT]);
    const units: PatchUnit[] = [];
    for (const { id, type, state } of raw.units.slice(0, 24)) {
      // Only units from the catalog can load, never a URL from the link.
      if (typeof id !== "string" || !/^\w{1,40}$/.test(id) || ids.has(id) || !types.has(type)) continue;
      ids.add(id);
      units.push({ id, type, state: state && typeof state === "object" ? state : {} });
    }
    const known = (end: unknown): end is string =>
      typeof end === "string" && /^\w+\.\w+$/.test(end) && ids.has(end.split(".")[0]);
    return {
      bpm: Math.min(180, Math.max(60, Number(raw.bpm) || 112)),
      swing: Math.min(0.6, Math.max(0, Number(raw.swing) || 0)),
      units,
      cables: raw.cables
        .slice(0, 200)
        .filter((cable: Cable) => known(cable?.from) && known(cable?.to))
        .map(({ from, to }: Cable) => ({ from, to })),
    };
  } catch {
    return undefined;
  }
}
