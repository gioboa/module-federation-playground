import { num, oneOf, transport, type UnitFactory } from "@voltage/core";
import { createEffect, createRoot, on } from "solid-js";
import { createStore, unwrap } from "solid-js/store";
import { render } from "solid-js/web";
import { DIVISIONS, Panel, type Params } from "./Panel.tsx";
import css from "./panel.css?inline";

const factory: UnitFactory = {
  create(ctx, state, changed) {
    const [params, setParams] = createStore<Params>({
      division: oneOf(state.division, Object.keys(DIVISIONS) as (keyof typeof DIVISIONS)[], "3/16"),
      tone: num(state.tone, 0.55, 0, 1),
      feedback: num(state.feedback, 0.55, 0, 1),
      mix: num(state.mix, 0.4, 0, 1),
    });

    // Ping-pong: each repeat crosses to the other side.
    const input = new GainNode(ctx);
    const output = new GainNode(ctx);
    const wet = new GainNode(ctx);
    const time = new GainNode(ctx, { gain: 0.004 });
    const filter = new BiquadFilterNode(ctx, { type: "lowpass", Q: 0.5 });
    const loop = new GainNode(ctx);
    const left = new DelayNode(ctx, { maxDelayTime: 2 });
    const right = new DelayNode(ctx, { maxDelayTime: 2 });
    input.connect(output);
    input.connect(filter).connect(left).connect(right).connect(loop).connect(filter);
    left.connect(new StereoPannerNode(ctx, { pan: -0.8 })).connect(wet);
    right.connect(new StereoPannerNode(ctx, { pan: 0.8 })).connect(wet);
    wet.connect(output);
    time.connect(left.delayTime);
    time.connect(right.delayTime);

    const update = () => {
      const now = ctx.currentTime;
      const seconds = Math.min(1.9, transport.stepDuration * DIVISIONS[params.division]);
      left.delayTime.setTargetAtTime(seconds, now, 0.08);
      right.delayTime.setTargetAtTime(seconds, now, 0.08);
      filter.frequency.setTargetAtTime(200 * 45 ** params.tone, now, 0.02);
      loop.gain.setTargetAtTime(params.feedback * 0.92, now, 0.02);
      wet.gain.setTargetAtTime(params.mix, now, 0.02);
    };
    let bpm = transport.bpm;
    const stopClock = transport.onChange(() => {
      if (bpm === transport.bpm) return;
      bpm = transport.bpm;
      update();
    });
    const dispose = createRoot((dispose) => {
      createEffect(update);
      createEffect(on(() => ({ ...params }), changed, { defer: true }));
      return dispose;
    });

    return {
      inputs: {
        in: { signal: "audio", node: input },
        time: { signal: "cv", node: time },
      },
      outputs: { out: { signal: "audio", node: output } },
      mount(element) {
        // Shadow DOM keeps this unit's plain class names to itself.
        const root = element.shadowRoot ?? element.attachShadow({ mode: "open" });
        return render(
          () => (
            <>
              <style>{css}</style>
              <Panel params={params} set={setParams} />
            </>
          ),
          root,
        );
      },
      getState: () => ({ ...unwrap(params) }),
      destroy() {
        stopClock();
        dispose();
        loop.disconnect();
        output.disconnect();
      },
    };
  },
};

export default factory;
