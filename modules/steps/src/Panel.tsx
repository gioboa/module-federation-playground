import { transport, type VoltKnob } from "@voltage/core";
import { memo, useEffect, useRef, useSyncExternalStore, type DetailedHTMLProps, type HTMLAttributes } from "react";
import styles from "./Panel.module.css";
import { ROWS, shuffle, type Store } from "./pattern.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "volt-knob": DetailedHTMLProps<HTMLAttributes<VoltKnob>, VoltKnob> & {
        label: string;
        min: number;
        max: number;
        value: number;
        onturn: (event: CustomEvent<number>) => void;
      };
    }
  }
}

const Column = memo(function Column(props: {
  step: number;
  note: number | null;
  active: boolean;
  paint: (step: number, note: number | null) => void;
}) {
  const { step, note, active, paint } = props;
  return (
    <div className={styles.column} data-active={active || undefined}>
      {Array.from({ length: ROWS }, (_, i) => ROWS - 1 - i).map((row) => (
        <button
          key={row}
          type="button"
          aria-label={`Step ${step + 1}, note ${row + 1}`}
          aria-pressed={note === row}
          data-step={step}
          data-row={row}
          // Pointer input is handled by the grid. This covers the keyboard.
          onClick={(event) => event.detail === 0 && paint(step, note === row ? null : row)}
        />
      ))}
    </div>
  );
});

export function Panel({ store }: { store: Store }) {
  const pattern = useSyncExternalStore(store.subscribe, store.get);
  const playhead = useSyncExternalStore(
    (listener) => transport.onChange(listener),
    () => transport.playhead,
  );
  const erasing = useRef<boolean | null>(null);

  const paint = useRef((step: number, note: number | null) => {
    const notes = [...store.get().notes];
    if (notes[step] === note) return;
    notes[step] = note;
    store.set({ notes });
  }).current;

  useEffect(() => {
    const release = () => (erasing.current = null);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  const draw = (x: number, y: number) => {
    const cell = document.elementFromPoint(x, y) as HTMLElement | null;
    if (!cell?.dataset.row) return;
    const step = Number(cell.dataset.step);
    const row = Number(cell.dataset.row);
    erasing.current ??= store.get().notes[step] === row;
    if (!erasing.current) paint(step, row);
    else if (store.get().notes[step] === row) paint(step, null);
  };

  return (
    <div className={styles.panel}>
      <div
        className={styles.grid}
        role="group"
        aria-label="Note pattern"
        onPointerDown={(event) => event.button === 0 && draw(event.clientX, event.clientY)}
        onPointerMove={(event) => erasing.current !== null && draw(event.clientX, event.clientY)}
      >
        {pattern.notes.map((note, step) => (
          <Column key={step} step={step} note={note} active={playhead === step} paint={paint} />
        ))}
      </div>
      <div className={styles.controls}>
        <volt-knob label="Root" min={-12} max={12} value={pattern.root}
          onturn={(event) => store.set({ root: Math.round(event.detail) })} />
        <volt-knob label="Length" min={0.05} max={1} value={pattern.length}
          onturn={(event) => store.set({ length: event.detail })} />
        <div className={styles.buttons}>
          <button type="button" onClick={() => store.set({ notes: shuffle() })}>Shuffle</button>
          <button type="button" aria-pressed={pattern.drift}
            onClick={() => store.set({ drift: !pattern.drift })}>Drift</button>
        </div>
      </div>
    </div>
  );
}
