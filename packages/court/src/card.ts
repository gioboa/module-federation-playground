export type Skills = { speed: number; power: number; touch: number };

/** What the club knows about a player before any of their code is loaded. It travels in mf-manifest.json. */
export type Card = {
  name: string;
  hand: "right" | "left";
  /** One sentence about how they play. */
  style: string;
  skills: Skills;
  /** What the app is built with. */
  built: string;
};
