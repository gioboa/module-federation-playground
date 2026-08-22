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

/** The orchestra is optional: without it the game is silent, and counts the beats itself. */
export function createMusic(address: string) {
  let orchestra: Orchestra | undefined;
  let asked = false;
  let muted = false;
  let theme: Theme | undefined;
  let level = 0;
  let counted = 0;

  async function call() {
    if (asked) return;
    asked = true;
    try {
      const module = await loadFrom<{ createOrchestra(): Orchestra }>(address, "orchestra");
      orchestra = module.createOrchestra();
      orchestra.mute(muted);
      orchestra.mood(level);
      if (theme) orchestra.play(theme);
    } catch (error) {
      console.error(error);
      asked = false;
    }
  }

  // Browsers allow sound only after the first touch or key.
  const wake = () => {
    if (!muted) void call();
    orchestra?.resume();
  };
  addEventListener("pointerdown", wake);
  addEventListener("keydown", wake);

  return {
    play(next: Theme) {
      theme = next;
      counted = 0;
      orchestra?.play(next);
    },
    mood(next: number) {
      level = next;
      orchestra?.mood(next);
    },
    sound: (name: Sound) => orchestra?.sound(name),
    mute(on: boolean) {
      muted = on;
      orchestra?.mute(on);
    },
    beat(dt: number) {
      counted += (dt * (theme?.bpm ?? 100)) / 60;
      return orchestra?.beat() ?? counted;
    },
  };
}

export type Music = ReturnType<typeof createMusic>;
