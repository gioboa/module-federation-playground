import { clock, type Film, RATIO } from "@controcampo/projector";
import { useEffect, useRef, useState } from "react";
import { loadTitles } from "./films.ts";

const HEIGHT = 56;
const GAP = 3;

/** The whole film at a glance: real frames, drawn by the film itself. Drag it to move through time. */
export function Strip({ film }: { film: Film }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const [playing, setPlaying] = useState(true);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const watching = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    watching.observe(canvas.current!);
    return () => watching.disconnect();
  }, []);

  useEffect(
    () =>
      clock.watch((seconds) => {
        const part = seconds / clock.loop;
        head.current!.style.transform = `translateX(${part * 100}%)`;
        slider.current!.value = String(part);
        slider.current!.setAttribute("aria-valuetext", `${seconds.toFixed(0)} of ${clock.loop} seconds`);
        setPlaying(clock.playing);
      }),
    [],
  );

  useEffect(() => {
    if (!width) return;
    let gone = false;
    void (async () => {
      const titles = await loadTitles(film.id).catch(() => undefined);
      if (!titles || gone) return;
      const scale = Math.min(devicePixelRatio, 2);
      const strip = canvas.current!;
      strip.width = width * scale;
      strip.height = HEIGHT * scale;
      const pen = strip.getContext("2d")!;
      const small = Object.assign(document.createElement("canvas"), { width: Math.round(HEIGHT * RATIO * scale), height: HEIGHT * scale });
      const print = titles.print(small);
      const wide = HEIGHT * RATIO;
      const count = Math.ceil((width + GAP) / (wide + GAP));
      // One frame at a time, so that the big picture never waits.
      for (let i = 0; i < count && !gone; i++) {
        const middle = Math.min(width, i * (wide + GAP) + wide / 2);
        print.draw((middle / width) * titles.seconds);
        pen.drawImage(small, i * (wide + GAP) * scale, 0);
        await new Promise(requestAnimationFrame);
      }
      print.dispose();
    })();
    return () => {
      gone = true;
    };
  }, [film, width]);

  function toggle() {
    if (clock.playing) clock.pause();
    else clock.play();
    setPlaying(clock.playing);
  }

  return (
    <div className="strip">
      <button type="button" className="play" aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
        <svg viewBox="0 0 20 20" aria-hidden="true">{playing ? <path d="M5 3h3v14H5zM12 3h3v14h-3z" /> : <path d="M5 2.5l12 7.5-12 7.5z" />}</svg>
      </button>
      <div className="frames">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="head" ref={head} aria-hidden="true" />
        <input
          ref={slider}
          type="range"
          min="0"
          max="1"
          step="0.002"
          defaultValue="0"
          aria-label="Moment of the film"
          onInput={(event) => clock.seek(event.currentTarget.valueAsNumber * clock.loop)}
        />
      </div>
    </div>
  );
}
