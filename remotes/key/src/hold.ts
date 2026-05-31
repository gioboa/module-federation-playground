export const HOLD_MS = 900;

/** Runs `done` after the button is held. Releasing early cancels. */
export function onHold(button: HTMLButtonElement, done: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const start = () => {
    if (timer) return;
    button.dataset.holding = "";
    timer = setTimeout(() => {
      stop();
      done();
    }, HOLD_MS);
  };
  const stop = () => {
    clearTimeout(timer);
    timer = undefined;
    delete button.dataset.holding;
  };
  const isPress = (event: KeyboardEvent) => event.key === " " || event.key === "Enter";
  button.addEventListener("pointerdown", (event) => event.button === 0 && start());
  for (const type of ["pointerup", "pointerleave", "pointercancel", "blur"]) button.addEventListener(type, stop);
  button.addEventListener("keydown", (event) => {
    if (!isPress(event)) return;
    event.preventDefault();
    if (!event.repeat) start();
  });
  button.addEventListener("keyup", (event) => isPress(event) && stop());
  // A long touch would otherwise open the context menu.
  button.addEventListener("contextmenu", (event) => event.preventDefault());
  return stop;
}
