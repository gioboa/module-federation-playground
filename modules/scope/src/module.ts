import { num, type UnitFactory } from "@voltage/core";
import { createRenderer } from "./renderer.ts";

const BINS = 512;

const factory: UnitFactory = {
  create(ctx, state, changed) {
    let folds = Math.round(num(state.folds, 6, 1, 12));
    const input = new GainNode(ctx);
    const analyser = new AnalyserNode(ctx, { fftSize: BINS * 2, smoothingTimeConstant: 0.7 });
    const flash = new AnalyserNode(ctx, { fftSize: 32 });
    input.connect(analyser);

    return {
      inputs: {
        in: { signal: "audio", node: input },
        flash: { signal: "gate", node: flash },
      },
      outputs: { thru: { signal: "audio", node: input } },
      mount(element) {
        const canvas = document.createElement("canvas");
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", "Sound visualizer");
        canvas.style.cssText =
          "display:block;width:100%;height:206px;border-radius:3px;background:#000;object-fit:cover";
        const controls = document.createElement("div");
        controls.style.cssText =
          "display:flex;align-items:center;justify-content:space-between;margin-top:12px";
        const knob = document.createElement("volt-knob");
        knob.setAttribute("label", "Folds");
        knob.setAttribute("min", "1");
        knob.setAttribute("max", "12");
        knob.setAttribute("value", String(folds));
        knob.addEventListener("turn", (event) => {
          folds = Math.round((event as CustomEvent<number>).detail);
          changed();
        });
        const expand = document.createElement("button");
        expand.type = "button";
        expand.textContent = "Full screen";
        expand.style.cssText =
          "padding:8px 12px;border:2px solid;border-radius:3px;background:none;color:inherit;font:inherit;cursor:pointer";
        expand.onclick = () => canvas.requestFullscreen?.();
        controls.append(knob, expand);
        element.append(canvas, controls);

        const renderer = createRenderer(canvas);
        if (!renderer) {
          const note = document.createElement("p");
          note.textContent = "The scope needs WebGL 2, which this browser has turned off.";
          canvas.replaceWith(note);
          expand.remove();
          return () => element.replaceChildren();
        }

        const wave = new Uint8Array(BINS);
        const spectrum = new Uint8Array(BINS);
        const gate = new Float32Array(32);
        let glow = 0;
        let frame = 0;
        const draw = () => {
          frame = requestAnimationFrame(draw);
          const ratio = Math.min(devicePixelRatio, 2);
          const width = Math.round(canvas.clientWidth * ratio);
          const height = Math.round(canvas.clientHeight * ratio);
          if (!width || !height) return;
          if (canvas.width !== width) canvas.width = width;
          if (canvas.height !== height) canvas.height = height;
          analyser.getByteTimeDomainData(wave);
          analyser.getByteFrequencyData(spectrum);
          flash.getFloatTimeDomainData(gate);
          glow = Math.max(glow * 0.86, Math.min(1, Math.max(0, gate[0])));
          let sum = 0;
          for (const sample of wave) sum += (sample / 128 - 1) ** 2;
          const level = Math.sqrt(sum / BINS);
          renderer.draw({ wave, spectrum, level, flash: glow, folds });
        };
        draw();
        return () => {
          cancelAnimationFrame(frame);
          renderer.destroy();
          element.replaceChildren();
        };
      },
      getState: () => ({ folds }),
      destroy: () => input.disconnect(),
    };
  },
};

export default factory;
