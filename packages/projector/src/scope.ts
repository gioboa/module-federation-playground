/** Every film is in scope, and is drawn in the same units whatever the size of the canvas. */
export const RATIO = 2.39;
export const HEIGHT = 1000;
export const WIDTH = HEIGHT * RATIO;

/** Clears the picture with a colour and returns a pen in film units. */
export function scope(canvas: HTMLCanvasElement, background: string) {
  const pen = canvas.getContext("2d")!;
  pen.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  pen.globalAlpha = 1;
  pen.fillStyle = background;
  pen.fillRect(0, 0, WIDTH, HEIGHT);
  return pen;
}
