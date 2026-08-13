import type { GiantSign } from "./sign.ts";

export type Screen = "title" | "intro" | "fight" | "won" | "lost";

export interface WeaponCard {
  id: string;
  name: string;
  color: string;
}

export interface GameState {
  screen: Screen;
  giants: readonly (GiantSign & { id: string })[];
  selected: number;
  /** Is the selected giant on the stage, on its way, or not coming? */
  arrival: "coming" | "here" | "missing";
  beaten: readonly string[];
  weapons: readonly WeaponCard[];
  weapon: string;
  hp: number;
  maxHp: number;
  /** 1 when the player can dash again. */
  dash: number;
  /** Health left in the current phase, and phases left including it. */
  health: number;
  phase: number;
  phases: number;
  score: number;
  grazes: number;
  seconds: number;
  best: Readonly<Record<string, number>>;
  assist: boolean;
  sound: boolean;
}

/** What the screens can ask the stage to do. */
export type Command =
  | { type: "select"; step: number }
  | { type: "start" }
  | { type: "again" }
  | { type: "leave" }
  | { type: "retry" }
  | { type: "wield"; weapon: string }
  | { type: "assist"; on: boolean }
  | { type: "sound"; on: boolean }
  | { type: "summon"; address: string; done: (error?: string) => void };
