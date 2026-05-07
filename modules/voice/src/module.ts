import { num, oneOf, type UnitFactory } from "@voltage/core";
import { createApp, reactive, watch } from "vue";
import Panel from "./Panel.vue";
import { createVoice, WAVES } from "./voice.ts";

const factory: UnitFactory = {
  create(ctx, state, changed) {
    const params = reactive({
      wave: oneOf(state.wave, WAVES, "sawtooth"),
      octave: Math.round(num(state.octave, 0, -2, 2)),
      detune: num(state.detune, 9, 0, 50),
      sub: num(state.sub, 0.4, 0, 1),
      cutoff: num(state.cutoff, 520, 60, 9000),
      resonance: num(state.resonance, 8, 0, 20),
      sweep: num(state.sweep, 0.5, 0, 1),
      decay: num(state.decay, 0.12, 0.01, 1.2),
    });
    const voice = createVoice(ctx, params);
    const stop = watch(params, () => {
      voice.update(params);
      changed();
    });

    return {
      inputs: voice.inputs,
      outputs: voice.outputs,
      mount(element) {
        const app = createApp(Panel, { params, analyser: voice.analyser });
        app.mount(element);
        return () => app.unmount();
      },
      getState: () => ({ ...params }),
      destroy() {
        stop();
        voice.destroy();
      },
    };
  },
};

export default factory;
