import { clamp, type Vec } from "./dimensions.ts";
import { ballAt } from "./flight.ts";
import { ballAtArcs, type Lineup, Match } from "./match.ts";

/** The match and the moment of it that is on show. Behind the live moment, everything can be seen again. */
export class Tape {
  match: Match | undefined;
  /** The moment on show, and the last one that was played. */
  time = 0;
  live = 0;
  rate = 1;
  playing = true;
  private frames = new Set<(time: number, delta: number) => void>();
  private listeners = new Set<() => void>();
  private leave: (() => void) | undefined;
  /** Goes up with every change, for frameworks that compare snapshots. */
  version = 0;

  start(slots: Lineup, seed: number) {
    this.leave?.();
    this.match = new Match(slots, seed);
    this.leave = this.match.onChange(this.tell);
    this.time = this.live = 0;
    this.playing = true;
    this.match.play(0);
    this.tell();
  }

  get isLive() {
    return this.time >= this.live;
  }

  get rally() {
    return this.match?.rallyAt(this.time);
  }

  /** The hit whose ball is in the air. */
  get contact() {
    return this.rally?.contacts.findLast(({ at }) => at <= this.time);
  }

  get ball(): Vec | undefined {
    const rally = this.rally;
    if (!rally) return;
    const contact = this.contact;
    if (!contact) return this.time < rally.toss[0]!.start ? rally.toss[0]!.from : ballAtArcs(rally.toss, this.time);
    return ballAt(contact.flight, this.time);
  }

  /** Called once per frame by whoever owns the page. */
  advance(delta: number) {
    if (this.match && this.playing) {
      const behind = !this.isLive;
      this.time += delta * this.rate;
      if (this.time >= this.live) {
        this.live = this.time;
        this.match.play(this.live);
        if (behind) this.tell();
      }
    }
    for (const frame of this.frames) frame(this.time, delta);
  }

  seek(time: number) {
    const was = this.isLive;
    this.time = clamp(time, 0, this.live);
    if (was !== this.isLive) this.tell();
  }

  play(playing = true) {
    this.playing = playing;
    this.tell();
  }

  slow(rate: number) {
    this.rate = rate;
    this.tell();
  }

  onFrame(frame: (time: number, delta: number) => void) {
    this.frames.add(frame);
    return () => void this.frames.delete(frame);
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };

  private tell = () => {
    this.version++;
    for (const listener of this.listeners) listener();
  };
}

/** The one match of the page. */
export const tape = new Tape();
