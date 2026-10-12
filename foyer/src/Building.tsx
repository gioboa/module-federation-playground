import { cinema, type Show } from "@controcampo/projector";
import { useEffect, useRef, useState } from "react";

/** Loading starts when a visitor comes near the showtimes. */
export const rooms = () => Promise.all([import("room/room"), import("boxoffice/booking")]);

interface Props {
  show: Show;
  from: DOMRect;
  onDark(dark: boolean): void;
}

/** Everything behind the foyer: the auditorium, and the box office in front of it. */
export function Building({ show, from, onDark }: Props) {
  const hall = useRef<HTMLDivElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "open" | "closed">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let gone = false;
    const cleanups: (() => void)[] = [];
    void (async () => {
      try {
        const [{ enter }, { mount }] = await rooms();
        if (gone) return;
        const room = enter(hall.current!, from);
        cleanups.push(room.close);
        await room.lit;
        if (gone) return;
        onDark(true);
        setState("open");
        await room.arrived;
        if (!gone) cleanups.push(mount(desk.current!));
      } catch (error) {
        console.error(error);
        if (!gone) setState("closed");
      }
    })();
    return () => {
      gone = true;
      onDark(false);
      for (const cleanup of cleanups) cleanup();
    };
  }, [show, from, onDark, attempt]);

  return (
    <div className="building" data-state={state}>
      <div className="hall" ref={hall} />
      <div className="desk" ref={desk} />
      {state === "closed" && (
        <div className="missing" role="alert">
          <p>The doors of the auditorium are stuck.</p>
          <button type="button" onClick={() => (setState("loading"), setAttempt(attempt + 1))}>Try again</button>
          <button type="button" onClick={() => cinema.leave()}>Back to the foyer</button>
        </div>
      )}
    </div>
  );
}
