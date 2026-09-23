/** The opening titles of a film. Every picture depends only on its time, so it can be drawn in any order. */
export interface Titles {
  /** Length of the loop. */
  seconds: number;
  /** Loads what the pictures need, such as fonts. */
  prepare(): Promise<void>;
  /** Takes over a canvas. Its size may change between two pictures. */
  print(canvas: HTMLCanvasElement): Print;
}

export interface Print {
  draw(seconds: number): void;
  dispose(): void;
}

export interface TitlesModule {
  titles: Titles;
}

/** Puts something on the page and returns how to take it away. */
export type Mount = (element: HTMLElement) => () => void;
