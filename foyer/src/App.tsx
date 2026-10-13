import { cinema, type Show } from "@controcampo/projector";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Building, rooms } from "./Building.tsx";
import { readProgramme } from "./films.ts";
import { Picture, type PictureHandle } from "./Picture.tsx";
import { Preview } from "./Preview.tsx";
import { Showtimes } from "./Showtimes.tsx";
import { Strip } from "./Strip.tsx";
import { Tickets } from "./Tickets.tsx";

export function App() {
  const { films, film, show } = useSyncExternalStore(cinema.watch, cinema.get);
  const picture = useRef<PictureHandle>(null);
  const [from, setFrom] = useState<DOMRect>();
  const [dark, setDark] = useState(false);
  const [closed, setClosed] = useState(false);

  const open = useCallback(async () => {
    setClosed(false);
    const found = await readProgramme().catch((error) => (console.error(error), []));
    if (!found.length) return setClosed(true);
    cinema.announce(found);
    cinema.show(found[0].id);
  }, []);
  useEffect(() => void open(), [open]);

  useEffect(() => {
    if (!film) return;
    const { style } = document.documentElement;
    style.setProperty("--paper", film.paper);
    style.setProperty("--ink", film.ink);
    style.setProperty("--accent", film.accent);
    document.querySelector<HTMLMetaElement>("meta[name=theme-color]")!.content = film.paper;
    document.title = `${film.title} at Controcampo`;
  }, [film]);

  function enter(chosen: Show) {
    scrollTo({ top: 0 });
    setFrom(picture.current!.place());
    cinema.enter(chosen);
  }

  if (!film) {
    return (
      <main className="empty">
        <h1>Controcampo</h1>
        {closed && <p role="alert">The programme is not available. <button type="button" className="quiet" onClick={open}>Ask again</button></p>}
      </main>
    );
  }

  const index = films.indexOf(film);
  return (
    <>
      <div className="foyer" data-dark={dark || undefined} inert={Boolean(show)}>
        <header className="top">
          <p className="name">Controcampo</p>
          <nav aria-label="Films">
            {films.map((one) => (
              <button key={one.id} type="button" aria-current={one === film ? "page" : undefined} onClick={() => cinema.show(one.id)}>{one.title}</button>
            ))}
          </nav>
          <Preview />
          <Tickets />
        </header>
        <main>
          <Picture film={film} index={index} ref={picture} />
          <Strip film={film} />
          <div className="about" key={film.id}>
            <div>
              <h1><span>{film.title}</span></h1>
              <p className="line">{film.line}</p>
            </div>
            <dl>
              <dt>Directed by</dt><dd>{film.director}</dd>
              <dt>Year</dt><dd>{film.year}</dd>
              <dt>Length</dt><dd>{film.minutes} min</dd>
            </dl>
            <Showtimes film={film} onChoose={enter} onApproach={() => void rooms().catch(() => {})} />
          </div>
        </main>
      </div>
      {show && from && <Building show={show} from={from} onDark={setDark} />}
    </>
  );
}
