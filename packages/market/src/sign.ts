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

const COLOR = /^#[0-9a-f]{6}$/i;

/** Reads a sign from a manifest of unknown origin, or returns undefined. */
export function readSign(manifest: unknown): StallSign | undefined {
  const sign = (manifest as { stall?: Partial<StallSign> } | null)?.stall;
  if (typeof sign?.title !== "string" || !sign.title) return;
  if (!COLOR.test(sign.color ?? "") || !COLOR.test(sign.ink ?? "")) return;
  return {
    title: sign.title.slice(0, 24),
    trade: typeof sign.trade === "string" ? sign.trade.slice(0, 80) : "",
    color: sign.color!,
    ink: sign.ink!,
    overhead: typeof sign.overhead === "string" ? sign.overhead : undefined,
  };
}
