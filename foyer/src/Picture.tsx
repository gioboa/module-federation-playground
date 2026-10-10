import type { Film } from "@controcampo/projector";
import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createGate, type GateState } from "./gate.ts";

export interface PictureHandle {
  /** Where the picture is on the page. */
  place(): DOMRect;
}

export function Picture({ film, index, ref }: { film: Film; index: number; ref: Ref<PictureHandle> }) {
  const box = useRef<HTMLDivElement>(null);
  const gate = useRef<ReturnType<typeof createGate>>(null);
  const last = useRef(0);
  const [state, setState] = useState<GateState>("loading");
  const [attempt, setAttempt] = useState(0);

  useImperativeHandle(ref, () => ({ place: () => box.current!.getBoundingClientRect() }), []);

  useEffect(() => {
    const created = createGate(box.current!, setState);
    gate.current = created;
    return () => {
      gate.current = null;
      created.dispose();
    };
  }, []);

  useEffect(() => {
    void gate.current?.show(film, index >= last.current);
    last.current = index;
  }, [film, index, attempt]);

  return (
    <div className="picture" data-state={state}>
      <div className="gate" ref={box} role="img" aria-label={`Opening titles of ${film.title}`} />
      {state === "loading" && (
        <svg className="leader" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="30" />
          <circle className="sweep" cx="50" cy="50" r="30" pathLength="1" />
        </svg>
      )}
      {state === "missing" && (
        <div className="missing" role="alert">
          <p>The reel has not arrived.</p>
          <button type="button" onClick={() => setAttempt(attempt + 1)}>Ask again</button>
        </div>
      )}
    </div>
  );
}
