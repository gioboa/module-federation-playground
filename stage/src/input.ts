const KEYS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
};
const DASHES = ["Space", "ShiftLeft", "ShiftRight", "KeyX"];

/** Keyboard, gamepad, and dragging with a finger or the mouse. */
export function createInput(canvas: HTMLCanvasElement) {
  const held = new Set<string>();
  let dash = false;
  let finger: { id: number; x: number; y: number } | undefined;
  let drag = { x: 0, z: 0 };
  let tapped = 0;
  let padDown = false;

  addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLInputElement) return;
    if (event.code in KEYS) held.add(event.code);
    if (DASHES.includes(event.code) && !event.repeat) dash = true;
  });
  addEventListener("keyup", (event) => held.delete(event.code));
  addEventListener("blur", () => held.clear());
