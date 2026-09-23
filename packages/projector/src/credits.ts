/**
 * What the programme says about a film. It travels in the remote's mf-manifest.json,
 * so the page is complete before any of the film's code is loaded.
 */
export interface Credits {
  title: string;
  director: string;
  year: number;
  minutes: number;
  /** What it is about, in a sentence. */
  line: string;
  /** Colours of the page around the film. */
  paper: string;
  ink: string;
  accent: string;
  /** A moment that looks good when nothing moves. */
  still: number;
}

/** For the `additionalData` hook of the Vite plugin, which puts it into the manifest. */
export function writeCredits(credits: Credits) {
  return ({ stats }: { stats: object }) => Object.assign(stats, { film: credits }) as never;
}
