import type { InputJack, OutputJack, State, Unit, UnitFactory } from "@voltage/core";
import { loadFactory, type CatalogEntry } from "./catalog.ts";
import { output } from "./output.ts";
import { OUTPUT, type Cable, type PatchUnit } from "./patch.ts";

export interface Slot {
  id: string;
  title: string;
  entry?: CatalogEntry;
  status: "loading" | "ready" | "failed";
  /** Last known settings, kept while the unit is loading or offline. */
  state: State;
  unit?: Unit;
  /** One level tap per output jack. */
  taps: Map<string, AnalyserNode>;
  loadTime?: number;
}

type Change = "units" | "cables" | "state";

/** Owns the units and the Web Audio connections between them. Knows no DOM. */
export class Rack {
  readonly ctx = new AudioContext({ latencyHint: "interactive" });
  readonly slots = new Map<string, Slot>();
  cables: Cable[] = [];

  #wired = new Map<string, () => void>();
  #changed: (change: Change, slot?: Slot) => void;
  #catalog: Map<string, CatalogEntry>;

  constructor(catalog: CatalogEntry[], changed: (change: Change, slot?: Slot) => void) {
    this.#catalog = new Map(catalog.map((entry) => [entry.name, entry]));
    this.#changed = changed;
    const slot = this.#slot(OUTPUT, "Output", {});
    void this.#start(slot, () => output);
  }

  add(type: string, patched?: PatchUnit) {
    const entry = this.#catalog.get(type);
    if (!entry) throw new Error(`Unknown unit ${type}`);
    let number = 1;
    let id = patched?.id ?? type;
    while (this.slots.has(id)) id = `${type}${++number}`;
    const same = [...this.slots.values()].filter((slot) => slot.entry === entry);
    const title = same.length ? `${entry.title} ${same.length + 1}` : entry.title;
    const slot = this.#slot(id, title, patched?.state ?? {}, entry);
    void this.#start(slot, () => loadFactory(entry));
    return slot;
  }

  retry(slot: Slot) {
    const { entry } = slot;
    if (!entry) return;
    // One remote can back several slots, and all of them are waiting for it.
    const factory = loadFactory(entry);
    for (const other of this.slots.values()) {
      if (other.entry === entry && other.status === "failed") void this.#start(other, () => factory);
    }
  }

  remove(id: string) {
    const slot = this.slots.get(id);
    if (!slot || id === OUTPUT) return;
    this.cables = this.cables.filter(({ from, to }) => ![from, to].some((end) => end.startsWith(`${id}.`)));
    this.#rewire();
    this.slots.delete(id);
    slot.unit?.destroy();
    this.#changed("units", slot);
    this.#changed("cables");
  }

  clear() {
    for (const id of this.slots.keys()) this.remove(id);
    this.cables = [];
    this.#rewire();
  }

  connect(from: string, to: string) {
    if (this.cables.some((cable) => cable.from === from && cable.to === to)) return;
    this.cables = [...this.cables, { from, to }];
    this.#rewire();
    this.#changed("cables");
  }

  disconnect(cable: Cable) {
    this.cables = this.cables.filter((other) => other !== cable);
    this.#rewire();
    this.#changed("cables");
  }

  jack(end: string) {
    const [id, name] = end.split(".");
    const slot = this.slots.get(id);
    return { slot, name };
  }

  #slot(id: string, title: string, state: State, entry?: CatalogEntry) {
    const slot: Slot = { id, title, entry, state, status: "loading", taps: new Map() };
    this.slots.set(id, slot);
    this.#changed("units", slot);
    return slot;
  }

  async #start(slot: Slot, load: () => UnitFactory | Promise<UnitFactory>) {
    slot.status = "loading";
    this.#changed("units", slot);
    const started = performance.now();
    try {
      const factory = await load();
      const unit = await factory.create(this.ctx, slot.state, () => this.#changed("state"));
      // The unit may have been removed while its code was on the way.
      if (this.slots.get(slot.id) !== slot) return unit.destroy();
      slot.unit = unit;
      slot.loadTime = performance.now() - started;
      slot.status = "ready";
      for (const [name, { node }] of Object.entries(unit.outputs)) {
        const tap = new AnalyserNode(this.ctx, { fftSize: 256 });
        node.connect(tap);
        slot.taps.set(name, tap);
      }
    } catch (error) {
      console.warn(`${slot.title} did not load`, error);
      if (this.slots.get(slot.id) !== slot) return;
      slot.status = "failed";
    }
    this.#rewire();
    this.#changed("units", slot);
    this.#changed("cables");
  }

  /** Makes the audio graph match `cables`. Cables to missing units wait. */
  #rewire() {
    const wanted = new Set(this.cables.map(({ from, to }) => `${from}>${to}`));
    for (const [key, unplug] of this.#wired) {
      if (wanted.has(key)) continue;
      unplug();
      this.#wired.delete(key);
    }
    for (const { from, to } of this.cables) {
      const key = `${from}>${to}`;
      if (this.#wired.has(key)) continue;
      const source = this.jack(from);
      const target = this.jack(to);
      const output: OutputJack | undefined = source.slot?.unit?.outputs[source.name];
      const input: InputJack | undefined = target.slot?.unit?.inputs[target.name];
      if (!output || !input) continue;
      if (input.node instanceof AudioParam) {
        const param = input.node;
        output.node.connect(param);
        this.#wired.set(key, () => output.node.disconnect(param));
      } else {
        const node = input.node;
        output.node.connect(node);
        this.#wired.set(key, () => output.node.disconnect(node));
      }
    }
  }
}
