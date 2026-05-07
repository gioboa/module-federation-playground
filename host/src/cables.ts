import type { Cable } from "./patch.ts";
import type { Rack } from "./rack.ts";

interface Point {
  x: number;
  y: number;
}

interface Drawn {
  group: SVGGElement;
  /** The lowest point of the cable, moved by a damped spring. */
  belly?: Point;
  speed: Point;
  flow: number;
}

const SVG = "http://www.w3.org/2000/svg";
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/** Draws the cables and turns pointer and keyboard input into connections. */
export class Cables {
  #drawn = new Map<string, Drawn>();
  /** The jack a loose cable hangs from, and where its other end is. */
  #loose?: { anchor: HTMLElement; end: Point };
  #press?: { jack: HTMLElement; x: number; y: number; moved: boolean };
  #samples = new Float32Array(256);

  constructor(
    private rack: () => Rack,
    private container: HTMLElement,
    private svg: SVGSVGElement,
    private say: (message: string) => void,
  ) {
    container.addEventListener("pointerdown", (event) => this.#down(event));
    window.addEventListener("pointermove", (event) => this.#move(event));
    window.addEventListener("pointerup", (event) => this.#up(event));
    window.addEventListener("pointercancel", () => this.#cancel());
    container.addEventListener("click", (event) => {
      const jack = jackAt(event.target);
      // Pointer clicks were handled on release. This one is from the keyboard.
      if (jack && event.detail === 0) this.#choose(jack);
    });
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") this.#cancel();
      const jack = jackAt(event.target);
      if (jack && (event.key === "Delete" || event.key === "Backspace")) {
        event.preventDefault();
        const cables = this.#at(jack);
        for (const cable of cables) this.rack().disconnect(cable);
        this.say(cables.length ? `Unplugged ${name(jack)}` : `Nothing is plugged into ${name(jack)}`);
      }
    });
    const frame = () => {
      this.#draw();
      requestAnimationFrame(frame);
    };
    frame();
  }

  #at(jack: HTMLElement) {
    const id = jack.dataset.jack!;
    return this.rack().cables.filter(({ from, to }) => from === id || to === id);
  }

  #down(event: PointerEvent) {
    const jack = jackAt(event.target);
    if (!jack || event.button) return;
    // Touch captures the pointer implicitly, which would hide the drop target.
    if (jack.hasPointerCapture(event.pointerId)) jack.releasePointerCapture(event.pointerId);
    this.#press = { jack, x: event.clientX, y: event.clientY, moved: false };
  }

  #move(event: PointerEvent) {
    const press = this.#press;
    if (press && !press.moved && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 6) {
      press.moved = true;
      let anchor = press.jack;
      // Pulling on a used input takes the cable out and leaves its other end in.
      const cable = press.jack.dataset.direction === "in" ? this.#at(press.jack).at(-1) : undefined;
      const source = cable && this.#jack(cable.from);
      if (cable && source) {
        this.rack().disconnect(cable);
        anchor = source;
      }
      this.#hang(anchor, event);
    }
    if (this.#loose) this.#loose.end = this.#local(event.clientX, event.clientY);
  }

  #up(event: PointerEvent) {
    const press = this.#press;
    if (!press) return;
    this.#press = undefined;
    if (!press.moved) return this.#choose(press.jack, event);
    const target = jackAt(document.elementFromPoint(event.clientX, event.clientY));
    if (this.#loose && target) this.#plug(this.#loose.anchor, target);
    this.#release();
  }

  /** Click or Enter: the first jack picks up a cable, the second plugs it in. */
  #choose(jack: HTMLElement, event?: PointerEvent) {
    const anchor = this.#loose?.anchor;
    if (!anchor) {
      this.#hang(jack, event);
      this.say(`Cable from ${name(jack)}. Choose an ${jack.dataset.direction === "out" ? "input" : "output"}, or press Escape.`);
    } else {
      if (anchor !== jack) this.#plug(anchor, jack);
      this.#release();
    }
  }

  #plug(a: HTMLElement, b: HTMLElement) {
    if (a.dataset.direction === b.dataset.direction) {
      if (a !== b) this.say("A cable runs from an output to an input.");
      return;
    }
    const [from, to] = a.dataset.direction === "out" ? [a, b] : [b, a];
    this.rack().connect(from.dataset.jack!, to.dataset.jack!);
    this.say(`Connected ${name(from)} to ${name(to)}`);
  }

  #hang(anchor: HTMLElement, event?: PointerEvent) {
    const start = this.#center(anchor);
    const end = event ? this.#local(event.clientX, event.clientY) : { x: start.x + 30, y: start.y + 30 };
    this.#loose = { anchor, end };
    this.container.dataset.wants = anchor.dataset.direction === "out" ? "in" : "out";
  }

  #release() {
    this.#loose = undefined;
    delete this.container.dataset.wants;
  }

  #cancel() {
    this.#press = undefined;
    this.#release();
  }

  #jack(id: string) {
    return this.container.querySelector<HTMLElement>(`[data-jack="${id}"]`);
  }

  #local(x: number, y: number): Point {
    const box = this.svg.getBoundingClientRect();
    return { x: x - box.left, y: y - box.top };
  }

  #center(jack: HTMLElement) {
    const box = jack.querySelector("i")!.getBoundingClientRect();
    return this.#local(box.left + box.width / 2, box.top + box.height / 2);
  }

  #level(cable: Cable) {
    const { slot, name } = this.rack().jack(cable.from);
    const tap = slot?.taps.get(name);
    if (!tap || this.rack().ctx.state !== "running") return 0;
    tap.getFloatTimeDomainData(this.#samples);
    let peak = 0;
    for (const sample of this.#samples) peak = Math.max(peak, Math.abs(sample));
    return Math.min(1, peak * 1.6);
  }

  #draw() {
    const seen = new Set<string>();
    for (const cable of this.rack().cables) {
      const from = this.#jack(cable.from);
      const to = this.#jack(cable.to);
      if (!from || !to) continue;
      const key = `${cable.from}>${cable.to}`;
      seen.add(key);
      this.#stroke(key, from, this.#center(from), this.#center(to), this.#level(cable));
    }
    if (this.#loose?.anchor.isConnected) {
      seen.add("loose");
      const { anchor, end } = this.#loose;
      this.#stroke("loose", anchor, this.#center(anchor), end, 0);
    }
    for (const [key, { group }] of this.#drawn) {
      if (seen.has(key)) continue;
      group.remove();
      this.#drawn.delete(key);
    }
  }

  #stroke(key: string, from: HTMLElement, a: Point, b: Point, level: number) {
    let drawn = this.#drawn.get(key);
    if (!drawn) {
      const group = document.createElementNS(SVG, "g");
      group.dataset.cable = key;
      for (const part of ["shadow", "wire", "flow"]) {
        const path = document.createElementNS(SVG, "path");
        path.setAttribute("class", part);
        group.append(path);
      }
      this.svg.append(group);
      drawn = { group, speed: { x: 0, y: 0 }, flow: 0 };
      this.#drawn.set(key, drawn);
    }
    drawn.group.dataset.signal = from.dataset.signal;

    const rest = {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2 + 36 + Math.hypot(a.x - b.x, a.y - b.y) * 0.22,
    };
    // New cables drop from the line between their ends and swing into place.
    drawn.belly ??= calm.matches ? rest : { x: rest.x, y: (a.y + b.y) / 2 };
    if (calm.matches) drawn.belly = rest;
    else {
      for (const axis of ["x", "y"] as const) {
        drawn.speed[axis] = (drawn.speed[axis] + (rest[axis] - drawn.belly[axis]) * 0.045) * 0.88;
        drawn.belly[axis] += drawn.speed[axis];
      }
      drawn.flow -= level * 2.4;
    }
    const { belly } = drawn;
    const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${belly.x.toFixed(1)} ${belly.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    for (const path of drawn.group.children) path.setAttribute("d", d);
    const flow = drawn.group.lastElementChild as SVGPathElement;
    flow.style.opacity = level.toFixed(2);
    flow.style.strokeDashoffset = drawn.flow.toFixed(1);
  }
}

function jackAt(target: EventTarget | null) {
  return target instanceof Element ? target.closest<HTMLElement>("[data-jack]") : null;
}

function name(jack: HTMLElement) {
  return jack.ariaLabel!.split(",")[0];
}
