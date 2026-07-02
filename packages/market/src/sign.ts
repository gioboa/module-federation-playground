/**
 * What a stall says about itself. It travels in the remote's mf-manifest.json,
 * so the street can put up the awning before it downloads any code.
 */
export interface StallSign {
  title: string;
  trade: string;
  /** Awning colour, and a dark one that is readable on white. */
  color: string;
  ink: string;
  /** An extra module to mount above the street, such as "./string". */
  overhead?: string;
}

/** Puts something on the page and returns how to take it away. */
export type Mount = (element: HTMLElement) => () => void;

export interface StallModule {
  mount: Mount;
}

/** The manifest hook of both the Vite and the Rspack plugin. */
export function writeSign(sign: StallSign) {
  return ({ stats }: { stats: object }) => Object.assign(stats, { stall: sign }) as never;
}
