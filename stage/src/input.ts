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

  canvas.addEventListener("pointerdown", (event) => {
    // A second finger, or a quick second tap, is a dash.
    if (finger || event.timeStamp - tapped < 280) dash = true;
    tapped = event.timeStamp;
    if (finger) return;
    canvas.setPointerCapture(event.pointerId);
    finger = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  canvas.addEventListener("pointermove", (event) => {
    if (finger?.id !== event.pointerId) return;
    // A stick that appears under the finger and follows it.
    const reach = 46;
    const dx = event.clientX - finger.x;
    const dy = event.clientY - finger.y;
    const far = Math.hypot(dx, dy);
    if (far > reach) {
      finger.x += dx * (1 - reach / far);
      finger.y += dy * (1 - reach / far);
    }
    drag = { x: dx / Math.max(reach, far), z: dy / Math.max(reach, far) };
  });
  const lift = (event: PointerEvent) => {
    if (finger?.id !== event.pointerId) return;
    finger = undefined;
    drag = { x: 0, z: 0 };
  };
  canvas.addEventListener("pointerup", lift);
  canvas.addEventListener("pointercancel", lift);

  return {
    wish() {
      let { x, z } = drag;
      for (const key of held) {
        x += KEYS[key][0];
        z += KEYS[key][1];
      }
      const pad = navigator.getGamepads?.().find((one) => one?.connected);
      if (pad && Math.hypot(pad.axes[0], pad.axes[1]) > 0.2) {
        x += pad.axes[0];
        z += pad.axes[1];
      }
      const down = Boolean(pad?.buttons[0]?.pressed);
      if (down && !padDown) dash = true;
      padDown = down;
      return { x, z };
    },
    /** True once for every press. */
    dash() {
      const pressed = dash;
      dash = false;
      return pressed;
    },
  };
}
