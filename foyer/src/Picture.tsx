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
