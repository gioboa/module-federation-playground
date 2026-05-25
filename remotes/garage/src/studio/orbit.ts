/** Turns the car by dragging. It keeps some momentum, then idles slowly. */
export function createOrbit(element: HTMLElement, start: number) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const idle = () => (calm.matches ? 0 : 0.1);
  let angle = start;
  let speed = idle();
  let last: number | undefined;

  const down = (event: PointerEvent) => {
    element.setPointerCapture(event.pointerId);
    last = event.clientX;
    speed = 0;
  };
  const move = (event: PointerEvent) => {
    if (last === undefined) return;
    const turn = (event.clientX - last) * 0.008;
    last = event.clientX;
    angle += turn;
    speed = Math.max(-4, Math.min(4, turn * 40));
  };
  const up = () => (last = undefined);
  element.addEventListener("pointerdown", down);
  element.addEventListener("pointermove", move);
  element.addEventListener("pointerup", up);
  element.addEventListener("pointercancel", up);

  return {
    /** Advances the turn and returns the current angle. */
    step(seconds: number) {
      if (last === undefined) {
        angle += speed * seconds;
        speed += (idle() - speed) * Math.min(1, seconds * 2.5);
        if (Math.abs(speed) < 0.001) speed = 0;
      }
      return angle;
    },
    dispose() {
      element.removeEventListener("pointerdown", down);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerup", up);
      element.removeEventListener("pointercancel", up);
    },
  };
}
