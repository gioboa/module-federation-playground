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

const COLOR = /^#[0-9a-f]{6}$/i;
const text = (value: unknown, most: number) => (typeof value === "string" ? value.slice(0, most) : "");
const number = (value: unknown) => (typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : 0);

/** Reads the credits from a manifest of unknown origin, or returns undefined. */
export function readCredits(manifest: unknown): Credits | undefined {
  const film = (manifest as { film?: Partial<Credits> } | null)?.film;
  const title = text(film?.title, 40);
  if (!film || !title) return;
  const { paper = "", ink = "", accent = "" } = film;
  if (![paper, ink, accent].every((color) => COLOR.test(color))) return;
  return {
    title, paper, ink, accent,
    director: text(film.director, 60),
    line: text(film.line, 160),
    year: number(film.year),
    minutes: number(film.minutes),
    still: number(film.still),
  };
}
