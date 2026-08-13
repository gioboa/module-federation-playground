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

export function createGame() {
  let state: GameState = {
    screen: "title",
    giants: [],
    selected: 0,
    arrival: "coming",
    beaten: [],
    weapons: [],
    weapon: "",
    hp: 5,
    maxHp: 5,
    dash: 1,
    health: 1,
    phase: 0,
    phases: 3,
    score: 0,
    grazes: 0,
    seconds: 0,
    best: {},
    assist: false,
    sound: false,
  };
  const watchers = new Set<(state: GameState) => void>();
  const servants = new Set<(command: Command) => void>();

  return {
    get: () => state,
    /** Only the stage changes the state. Nobody is told when nothing changed. */
    set(change: Partial<GameState>) {
      const keys = Object.keys(change) as (keyof GameState)[];
      if (keys.every((key) => Object.is(state[key], change[key]))) return;
      state = { ...state, ...change };
      for (const watcher of [...watchers]) watcher(state);
    },
    /** Calls back now and after every change. */
    watch(watcher: (state: GameState) => void) {
      watchers.add(watcher);
      watcher(state);
      return () => void watchers.delete(watcher);
    },
    send(command: Command) {
      for (const servant of [...servants]) servant(command);
    },
    serve(servant: (command: Command) => void) {
      servants.add(servant);
      return () => void servants.delete(servant);
    },
  };
}

export const game = createGame();
