import { num, type UnitFactory } from "@voltage/core";

/** The host's own unit: limiter, meter and speakers. */
export const output: UnitFactory = {
  create(ctx, state, changed) {
    let volume = num(state.volume, 0.7, 0, 1);
    // Control voltages can be patched in directly, so block DC first.
    const input = new BiquadFilterNode(ctx, { type: "highpass", frequency: 24 });
    const gain = new GainNode(ctx, { gain: volume });
    const limiter = new DynamicsCompressorNode(ctx, { threshold: -8, ratio: 16, attack: 0.003, release: 0.12 });
    const analyser = new AnalyserNode(ctx, { fftSize: 2048 });
    input.connect(gain).connect(limiter).connect(analyser).connect(ctx.destination);

    return {
      inputs: { in: { signal: "audio", node: input } },
      outputs: {},
      mount(element) {
        element.innerHTML = `
          <div class="meter" role="meter" aria-label="Output level" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
          <volt-knob label="Volume" min="0" max="1" value="${volume}"></volt-knob>`;
        const meter = element.querySelector<HTMLElement>(".meter")!;
        element.querySelector("volt-knob")!.addEventListener("turn", (event) => {
          volume = (event as CustomEvent<number>).detail;
          gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.01);
          changed();
        });
        const samples = new Float32Array(analyser.fftSize);
        let level = 0;
        const timer = setInterval(() => {
          analyser.getFloatTimeDomainData(samples);
          const rms = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
          const decibels = 20 * Math.log10(Math.max(rms, 1e-5));
          level = Math.max(level * 0.8, Math.min(1, Math.max(0, (decibels + 54) / 48)));
          if (level < 0.005) level = 0;
          meter.style.setProperty("--level", level.toFixed(3));
          meter.ariaValueNow = String(Math.round(level * 100));
        }, 50);
        return () => clearInterval(timer);
      },
      getState: () => ({ volume }),
      destroy: () => analyser.disconnect(),
    };
  },
};
