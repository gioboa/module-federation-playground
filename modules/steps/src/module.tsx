import { num, transport, voltage, type UnitFactory } from "@voltage/core";
import { createRoot } from "react-dom/client";
import { Panel } from "./Panel.tsx";
import { ROWS, SCALE, type Pattern } from "./pattern.ts";

const DEFAULT = [0, null, 3, null, 5, 3, null, 4, 0, null, 6, null, 5, null, 2, 4];

const factory: UnitFactory = {
  create(ctx, state, changed) {
    const saved = Array.isArray(state.notes) ? state.notes : DEFAULT;
    let pattern: Pattern = {
      notes: Array.from({ length: 16 }, (_, i) => {
        const note = saved[i];
        return Number.isInteger(note) && note >= 0 && note < ROWS ? note : null;
      }),
      root: Math.round(num(state.root, 0, -12, 12)),
      length: num(state.length, 0.55, 0.05, 1),
      drift: state.drift === true,
    };
    const listeners = new Set<() => void>();
    const pitch = voltage(ctx);
    const gate = voltage(ctx);

    const store = {
      get: () => pattern,
      set(change: Partial<Pattern>) {
        pattern = { ...pattern, ...change };
        listeners.forEach((listener) => listener());
        changed();
      },
      subscribe(listener: () => void) {
        listeners.add(listener);
        return () => void listeners.delete(listener);
      },
    };

    const stopSteps = transport.onStep((step, time, duration) => {
      if (step === 0 && pattern.drift) {
        const notes = [...pattern.notes];
        const at = Math.floor(Math.random() * 16);
        notes[at] = Math.random() < 0.3 ? null : Math.floor(Math.random() * ROWS);
        store.set({ notes });
      }
      const note = pattern.notes[step];
      if (note === null) return;
      pitch.offset.setValueAtTime((SCALE[note] + pattern.root) / 12, time);
      gate.offset.setValueAtTime(1, time);
      gate.offset.setValueAtTime(0, time + duration * pattern.length);
    });
    const stopChange = transport.onChange(() => {
      if (transport.playing) return;
      gate.offset.cancelScheduledValues(0);
      gate.offset.setValueAtTime(0, ctx.currentTime);
    });

    return {
      inputs: {},
      outputs: {
        pitch: { signal: "pitch", node: pitch },
        gate: { signal: "gate", node: gate },
      },
      mount(element) {
        const root = createRoot(element);
        root.render(<Panel store={store} />);
        return () => root.unmount();
      },
      getState: () => ({ ...pattern }),
      destroy() {
        stopSteps();
        stopChange();
        pitch.stop();
        gate.stop();
      },
    };
  },
};

export default factory;
