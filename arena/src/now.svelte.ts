import { type Contact, type Rally, type Score, type Slot, tape, view } from "@vetro/court";
import { createSubscriber } from "svelte/reactivity";

type Moment = { rally?: Rally; contact?: Contact; score?: Score; slots?: readonly Slot[]; over: boolean; decided?: boolean };

/** What is on show. It changes a few times in a rally, not with every frame. */
class Now {
  moment = $state.raw<Moment>({ over: false });
  #tape = createSubscriber((update) => tape.subscribe(update));
  #view = createSubscriber((update) => view.subscribe(update));

  get tape() {
    this.#tape();
    return { live: tape.isLive, playing: tape.playing, rate: tape.rate };
  }

  get view() {
    this.#view();
    return { camera: view.camera, surface: view.surface, tactics: view.tactics };
  }

  follow() {
    return tape.onFrame((time) => {
      const { rally, contact, match } = tape;
      if (!match || !rally) return;
      const decided = rally.decided !== undefined && time >= rally.decided;
      const score = (decided && rally.after) || rally.before;
      const slots = match.lineupAt(time);
      const over = score.winner !== undefined;
      const old = this.moment;
      if (old.rally === rally && old.contact === contact && old.score === score && old.slots === slots && old.over === over && old.decided === decided) return;
      this.moment = { rally, contact, score, slots, over, decided };
    });
  }
}

export const now = new Now();
