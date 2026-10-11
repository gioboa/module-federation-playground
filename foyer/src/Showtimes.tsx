import type { Film, Show } from "@controcampo/projector";
import { nextDays } from "./days.ts";
import { times } from "./films.ts";

interface Props {
  film: Film;
  onChoose(show: Show): void;
  /** Somebody is about to choose. */
  onApproach(): void;
}

export function Showtimes({ film, onChoose, onApproach }: Props) {
  return (
    <section className="showtimes" aria-label="Showtimes" onPointerEnter={onApproach} onFocus={onApproach}>
      {nextDays(film, times.get(film.id) ?? []).map(({ name, date, shows }) => (
        <div key={date} role="group" aria-label={name}>
          <h2>{name}</h2>
          {shows.map(({ over, ...show }) => (
            <button key={show.id} type="button" disabled={over} onClick={() => onChoose(show)}>{show.time}</button>
          ))}
        </div>
      ))}
    </section>
  );
}
