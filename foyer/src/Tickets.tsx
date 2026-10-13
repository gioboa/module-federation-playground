import { cinema } from "@controcampo/projector";
import { useRef, useState, useSyncExternalStore } from "react";
import { Dialog, type DialogHandle } from "./Dialog.tsx";

/** The tickets are drawn by the box office, which knows what they look like. */
export function Tickets() {
  const { tickets } = useSyncExternalStore(cinema.watch, cinema.get);
  const dialog = useRef<DialogHandle>(null);
  const place = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);
  const [problem, setProblem] = useState("");
  if (!tickets.length) return null;

  async function open() {
    dialog.current?.open();
    if (mounted.current) return;
    mounted.current = true;
    setProblem("");
    try {
      const { mount } = await import("boxoffice/tickets");
      mount(place.current!);
    } catch (error) {
      console.error(error);
      mounted.current = false;
      setProblem("The box office does not answer. Your tickets are safe.");
    }
  }

  return (
    <>
      <button type="button" className="quiet" onClick={open}>Tickets ({tickets.length})</button>
      <Dialog title="Your tickets" ref={dialog}>
        <p role="status">{problem}</p>
        <div ref={place} />
      </Dialog>
    </>
  );
}
