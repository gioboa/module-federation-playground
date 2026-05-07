import { num, transport, voltage, type UnitFactory } from "@voltage/core";
import { mount, unmount } from "svelte";
import { get, writable } from "svelte/store";
import Panel from "./Panel.svelte";
import { DRUMS, hit, noise, type Drum } from "./kit.ts";

export type Grid = Record<Drum, boolean[]>;

const DEFAULT: Record<Drum, string> = {
  kick: "x...x...x...x...",
  snare: "....x.......x...",
  hat: "x.x.x.x.x.x.x.xx",
  clap: "............x..x",
};

const factory: UnitFactory = {
  create(ctx, state, changed) {
    const saved = (state.grid ?? {}) as Partial<Record<Drum, unknown>>;
    const grid = writable(
      Object.fromEntries(
        DRUMS.map((drum) => {
          const row = typeof saved[drum] === "string" ? saved[drum] : DEFAULT[drum];
          return [drum, Array.from({ length: 16 }, (_, i) => row[i] === "x")];
        }),
      ) as Grid,
    );
    const level = writable(num(state.level, 0.8, 0, 1));
    const tone = writable(num(state.tone, 0.5, 0, 1));

    const mix = new GainNode(ctx);
    const trigger = voltage(ctx);
    const buffer = noise(ctx);

    const stops = [
      level.subscribe((value) => mix.gain.setTargetAtTime(value, ctx.currentTime, 0.01)),
      transport.onStep((step, time, duration) => {
        for (const drum of DRUMS) {
          if (get(grid)[drum][step]) hit(drum, ctx, mix, buffer, time, get(tone));
        }
        if (get(grid).kick[step]) {
          trigger.offset.setValueAtTime(1, time);
          trigger.offset.setValueAtTime(0, time + duration * 0.5);
        }
      }),
    ];
    // Subscribing to a store fires at once. Only report later edits.
    let ready = false;
    for (const store of [grid, level, tone]) stops.push(store.subscribe(() => ready && changed()));
    ready = true;

    return {
      inputs: {},
      outputs: {
        mix: { signal: "audio", node: mix },
        kick: { signal: "gate", node: trigger },
      },
      mount(target) {
        const panel = mount(Panel, { target, props: { grid, level, tone } });
        return () => void unmount(panel);
      },
      getState: () => ({
        grid: Object.fromEntries(
          DRUMS.map((drum) => [drum, get(grid)[drum].map((on) => (on ? "x" : ".")).join("")]),
        ),
        level: get(level),
        tone: get(tone),
      }),
      destroy() {
        for (const stop of stops) stop();
        trigger.stop();
        mix.disconnect();
      },
    };
  },
};

export default factory;
