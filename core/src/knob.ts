const TEMPLATE = `
<style>
  :host { display: inline-grid; justify-items: center; gap: 3px; width: 54px; touch-action: none; user-select: none; -webkit-user-select: none; cursor: ns-resize; outline: none; color: inherit; }
  svg { width: 42px; height: 42px; overflow: visible; }
  .track { fill: none; stroke: currentColor; stroke-opacity: .28; stroke-width: 3; }
  .value { fill: none; stroke: currentColor; stroke-width: 3; }
  .cap { fill: #1c1b1a; }
  .mark { stroke: #fff; stroke-width: 3; stroke-linecap: round; }
  :host(:focus-visible) .cap { stroke: #fff; stroke-width: 3; }
  span { font: 600 12px/1 "Barlow Condensed", sans-serif; white-space: nowrap; }
</style>
<svg viewBox="0 0 48 48" aria-hidden="true">
  <path class="track"/><path class="value"/><circle class="cap" cx="24" cy="24" r="15"/>
  <line class="mark" x1="24" y1="12" x2="24" y2="19"/>
</svg><span></span>`;

const SWEEP = 270;

function arc(from: number, to: number) {
  const at = (degrees: number) => {
    const radians = ((degrees - 90) * Math.PI) / 180;
    return `${(24 + 21 * Math.cos(radians)).toFixed(2)} ${(24 + 21 * Math.sin(radians)).toFixed(2)}`;
  };
  return `M${at(from)}A21 21 0 ${to - from > 180 ? 1 : 0} 1 ${at(to)}`;
}

/**
 * <volt-knob label min max value curve="log" unit>. Emits `turn` with the new
 * value in `detail`. A custom element, so all six frameworks can use it.
 */
export class VoltKnob extends HTMLElement {
  static observedAttributes = ["value", "label", "min", "max"];

  #value = 0;
  #initial?: number;
  #drag?: { y: number; position: number };

  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = TEMPLATE;
    this.addEventListener("pointerdown", (event) => {
      if (event.button) return;
      this.setPointerCapture(event.pointerId);
      this.#drag = { y: event.clientY, position: this.#position };
    });
    this.addEventListener("pointermove", (event) => {
      if (!this.#drag) return;
      const range = event.shiftKey ? 900 : 180;
      this.#turn(this.#drag.position + (this.#drag.y - event.clientY) / range);
    });
    const release = () => (this.#drag = undefined);
    this.addEventListener("pointerup", release);
    this.addEventListener("pointercancel", release);
    this.addEventListener("dblclick", () => this.#commit(this.#initial ?? this.value));
    this.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 0.01 : 0.05;
      const next = {
        ArrowUp: this.#position + step,
        ArrowRight: this.#position + step,
        ArrowDown: this.#position - step,
        ArrowLeft: this.#position - step,
        Home: 0,
        End: 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      this.#turn(next);
    });
  }

  // React and Vue assign properties, Svelte and Lit set attributes. Both work,
  // in any order: the value is only clamped when read, once the range is known.
  get min() {
    return Number(this.getAttribute("min") ?? 0);
  }
  set min(min: number) {
    this.setAttribute("min", String(min));
  }
  get max() {
    return Number(this.getAttribute("max") ?? 1);
  }
  set max(max: number) {
    this.setAttribute("max", String(max));
  }
  get value() {
    return Math.min(this.max, Math.max(this.min, this.#value));
  }
  set value(value: number) {
    this.#value = Number(value);
    this.#initial ??= this.#value;
    this.#render();
  }

  connectedCallback() {
    this.tabIndex = 0;
    this.setAttribute("role", "slider");
    this.#render();
  }

  attributeChangedCallback(name: string, _: string | null, value: string | null) {
    if (name === "value") this.value = Number(value);
    else this.#render();
  }

  get #log() {
    return this.getAttribute("curve") === "log";
  }

  /** Value as 0..1 along the sweep. */
  get #position() {
    const { min, max, value } = this;
    return this.#log ? Math.log(value / min) / Math.log(max / min) : (value - min) / (max - min);
  }

  #turn(position: number) {
    const { min, max } = this;
    const p = Math.min(1, Math.max(0, position));
    this.#commit(this.#log ? min * (max / min) ** p : min + p * (max - min));
  }

  #commit(value: number) {
    if (value === this.value) return;
    this.value = value;
    this.dispatchEvent(new CustomEvent("turn", { detail: this.value, bubbles: true }));
  }

  #render() {
    const root = this.shadowRoot!;
    const label = this.getAttribute("label") ?? "";
    const angle = -SWEEP / 2 + SWEEP * Math.min(1, Math.max(0, this.#position || 0));
    root.querySelector(".track")!.setAttribute("d", arc(-SWEEP / 2, SWEEP / 2));
    root.querySelector(".value")!.setAttribute("d", arc(-SWEEP / 2, angle));
    root.querySelector(".mark")!.setAttribute("transform", `rotate(${angle} 24 24)`);
    root.querySelector("span")!.textContent = label;
    const shown = this.max > 20 ? Math.round(this.value) : Number(this.value.toFixed(2));
    this.ariaLabel = label;
    this.ariaValueMin = String(this.min);
    this.ariaValueMax = String(this.max);
    this.ariaValueNow = String(shown);
    this.title = `${label}: ${shown}${this.getAttribute("unit") ?? ""}`;
  }
}

customElements.define("volt-knob", VoltKnob);
