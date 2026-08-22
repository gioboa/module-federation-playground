import type { Theme } from "@colossi/arena";
import { loadFrom } from "./remotes.ts";

export type Sound = "shot" | "hit" | "hurt" | "dash" | "graze" | "slam" | "phase" | "burst" | "win" | "lose" | "land";

interface Orchestra {
  resume(): void;
  play(theme: Theme): void;
  mood(level: number): void;
  sound(name: Sound): void;
  mute(on: boolean): void;
  /** Beats since the theme started, or undefined while nothing can be heard. */
  beat(): number | undefined;
}
