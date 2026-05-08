import { num, type UnitFactory } from "@voltage/core";
import { ChaosPanel } from "./panel.ts";

const loaded = new WeakMap<AudioContext, Promise<void>>();

/** Processor names are global to a context, so register only once. */
function loadWorklet(ctx: AudioContext) {
  let ready = loaded.get(ctx);
  if (!ready) {
    // Resolves against this remote's origin, not the host's.
    ready = ctx.audioWorklet.addModule(new URL("./lorenz.worklet.js", import.meta.url));
    ready.catch(() => loaded.delete(ctx));
    loaded.set(ctx, ready);
  }
  return ready;
}

const factory: UnitFactory = {
  async create(ctx, state, changed) {
    await loadWorklet(ctx);
    const params = {
      speed: num(state.speed, 1.2, 0.05, 400),
      rho: num(state.rho, 28, 1, 60),
    };
    const lorenz = new AudioWorkletNode(ctx, "voltage-lorenz", {
      numberOfInputs: 0,
      numberOfOutputs: 3,
      outputChannelCount: [1, 1, 1],
      parameterData: params,
    });
    const taps = [0, 1, 2].map((output) => {
      const tap = new GainNode(ctx);
      lorenz.connect(tap, output);
      return tap;
    });

    return {
      inputs: { speed: { signal: "cv", node: lorenz.parameters.get("speed")! } },
      outputs: {
        x: { signal: "cv", node: taps[0] },
        y: { signal: "cv", node: taps[1] },
        z: { signal: "cv", node: taps[2] },
      },
      mount(element) {
        const panel = new ChaosPanel();
        Object.assign(panel, params);
        panel.addEventListener("change", (event) => {
          const { name, value } = (event as CustomEvent<{ name: "speed" | "rho"; value: number }>).detail;
          params[name] = value;
          lorenz.parameters.get(name)!.setTargetAtTime(value, ctx.currentTime, 0.02);
          changed();
        });
        lorenz.port.onmessage = ({ data }) => panel.plot(data);
        element.append(panel);
        return () => {
          lorenz.port.onmessage = null;
          panel.remove();
        };
      },
      getState: () => ({ ...params }),
      destroy() {
        lorenz.port.postMessage("stop");
        lorenz.disconnect();
      },
    };
  },
};

export default factory;
