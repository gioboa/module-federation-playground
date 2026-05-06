/**
 * What a federated remote has to expose as "./module" to become a rack unit.
 *
 * Signals are plain Web Audio connections, so anything can be patched into
 * anything. By convention:
 *   audio  -1..1
 *   pitch  1.0 per octave, 0 = C3
 *   gate   0 or 1
 *   cv     -1..1
 */
export type Signal = "audio" | "pitch" | "gate" | "cv";

export interface OutputJack {
  signal: Signal;
  node: AudioNode;
}

export interface InputJack {
  signal: Signal;
  node: AudioNode | AudioParam;
}

export type State = Record<string, unknown>;

export interface Unit {
  inputs: Record<string, InputJack>;
  outputs: Record<string, OutputJack>;
  /** Renders the front panel. The returned function unmounts it. */
  mount(element: HTMLElement): () => void;
  getState(): State;
  /** Stops every source and releases listeners. */
  destroy(): void;
}

export interface UnitFactory {
  /** `state` comes from a shared link: treat it as untrusted input. */
  create(ctx: AudioContext, state: State, changed: () => void): Unit | Promise<Unit>;
}

/** Reads a finite number from saved state, clamped to its range. */
export function num(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

/** Reads one of a fixed set of options from saved state. */
export function oneOf<T extends string>(value: unknown, options: readonly T[], fallback: T) {
  return options.includes(value as T) ? (value as T) : fallback;
}

/** A constant-voltage output that other units can listen to. */
export function voltage(ctx: AudioContext, value = 0) {
  const source = new ConstantSourceNode(ctx, { offset: value });
  source.start();
  return source;
}
