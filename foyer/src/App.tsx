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
