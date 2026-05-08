import { css, html, LitElement } from "lit";

type Point = [x: number, y: number, z: number];
const TRAIL = 420;

export class ChaosPanel extends LitElement {
  static properties = { speed: { type: Number }, rho: { type: Number } };
  static styles = css`
    :host { display: grid; gap: 12px; }
    canvas { width: 100%; height: 158px; border-radius: 3px; background: #e4ddcd; }
    div { display: flex; gap: 10px; }
  `;

  declare speed: number;
  declare rho: number;
  #trail: Point[] = [];
  #frame = 0;

  plot(point: Point) {
    this.#trail.push(point);
    if (this.#trail.length > TRAIL) this.#trail.shift();
    this.#frame ||= requestAnimationFrame(() => {
      this.#frame = 0;
      this.#draw();
    });
  }

  #draw() {
    const canvas = this.renderRoot.querySelector("canvas");
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const { width, height } = canvas;
    const angle = performance.now() / 9000;
    g.clearRect(0, 0, width, height);
    g.lineWidth = 3;
    g.lineCap = "round";
    let previous: [number, number] | undefined;
    this.#trail.forEach(([x, y, z], i) => {
      const point: [number, number] = [
        width / 2 + (x * Math.cos(angle) + y * Math.sin(angle)) * (width / 62),
        height - 12 - z * (height / 56),
      ];
      if (previous) {
        const age = i / this.#trail.length;
        g.strokeStyle = `rgb(215 51 28 / ${age ** 2})`;
        g.beginPath();
        g.moveTo(...previous);
        g.lineTo(...point);
        g.stroke();
      }
      previous = point;
    });
    if (previous) {
      g.fillStyle = "#1c1b1a";
      g.beginPath();
      g.arc(...previous, 7, 0, 7);
      g.fill();
    }
  }

  #turn(name: "speed" | "rho", event: CustomEvent<number>) {
    this[name] = event.detail;
    this.dispatchEvent(new CustomEvent("change", { detail: { name, value: event.detail } }));
  }

  render() {
    return html`
      <canvas width="480" height="316" role="img" aria-label="Lorenz attractor"></canvas>
      <div>
        <volt-knob label="Speed" min="0.05" max="400" curve="log" .value=${this.speed}
          @turn=${(event: CustomEvent<number>) => this.#turn("speed", event)}></volt-knob>
        <volt-knob label="Rho" min="1" max="60" .value=${this.rho}
          @turn=${(event: CustomEvent<number>) => this.#turn("rho", event)}></volt-knob>
      </div>
    `;
  }
}

if (!customElements.get("chaos-panel")) customElements.define("chaos-panel", ChaosPanel);
