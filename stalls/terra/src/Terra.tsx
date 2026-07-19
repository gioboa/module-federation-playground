import { basket, euro, picture } from "@bancarelle/market";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { drawing, type Glaze, GLAZES, price, pull, RINGS, type Shape, SHAPES, THINNEST, WIDEST } from "./vase.ts";
import { createWheel } from "./wheel.ts";

const PARTS = ["Foot", "Lower belly", "Belly", "Upper belly", "Shoulder", "Neck", "Rim"];

export function Terra() {
  const [shape, setShape] = useState<Shape>(SHAPES.Amphora);
  const [glaze, setGlaze] = useState<Glaze>("Raw clay");
  /** Without WebGL there is a drawing instead of the wheel. It can be pulled in the same way. */
  const [flat, setFlat] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wheel = useRef<ReturnType<typeof createWheel>>(null);
  const hand = useRef<{ ring: number; side: number; x: number }>(null);

  useEffect(() => {
    let created: ReturnType<typeof createWheel>;
    try {
      created = createWheel(canvas.current!);
    } catch {
      setFlat(true);
      return;
    }
    wheel.current = created;
    return () => {
      wheel.current = null;
      created.dispose();
    };
  }, []);
  useEffect(() => wheel.current?.shape(shape), [shape]);
  useEffect(() => wheel.current?.glaze(GLAZES[glaze].color, glaze === "Raw clay"), [glaze]);

  function touch(event: PointerEvent<HTMLCanvasElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const height = wheel.current?.heightAt(event.clientY - box.top) ?? 1 - (event.clientY - box.top) / box.height;
    event.currentTarget.setPointerCapture(event.pointerId);
    hand.current = {
      ring: Math.round(height * (RINGS - 1)),
      side: event.clientX < box.left + box.width / 2 ? -1 : 1,
      x: event.clientX,
    };
  }

  function drag(event: PointerEvent) {
    const held = hand.current;
    if (!held) return;
    const by = ((event.clientX - held.x) * held.side) / 95;
    held.x = event.clientX;
    setShape((before) => pull(before, held.ring, by));
  }

  function buy() {
    const name = Object.keys(SHAPES).find((key) => SHAPES[key] === shape);
    basket.add({
      id: `terra:${glaze}:${shape.map((radius) => radius.toFixed(2)).join("-")}`,
      stall: "Terra",
      title: name ?? "Vase of your own",
      detail: glaze,
      price: price(shape, glaze),
      picture: picture(drawing(shape, glaze)),
    });
  }

  return (
    <div className="terra">
      <canvas
        ref={canvas}
        aria-hidden="true"
        onPointerDown={touch}
        onPointerMove={drag}
        onPointerUp={() => (hand.current = null)}
        onPointerCancel={() => (hand.current = null)}
      />
      {flat && <img className="flat" src={picture(drawing(shape, glaze))} alt="" />}
      <div className="tools">
        <div className="group" role="group" aria-label="Start from">
          {Object.entries(SHAPES).map(([name, start]) => (
            <button key={name} type="button" aria-pressed={shape === start} onClick={() => setShape(start)}>
              {name}
            </button>
          ))}
        </div>
        <fieldset className="glazes">
          <legend>Glaze</legend>
          {(Object.keys(GLAZES) as Glaze[]).map((name) => (
            <label key={name}>
              <input type="radio" name="glaze" checked={glaze === name} onChange={() => setGlaze(name)} />
              <i style={{ background: GLAZES[name].color }} />
              {name}
            </label>
          ))}
        </fieldset>
        <details>
          <summary>Shape it with sliders</summary>
          {PARTS.map((part, ring) => (
            <label key={part}>
              {part}
              <input
                type="range"
                min={THINNEST}
                max={WIDEST}
                step="0.01"
                value={shape[ring]}
                onChange={(event) => {
                  const radius = event.currentTarget.valueAsNumber;
                  setShape((before) => before.map((old, i) => (i === ring ? radius : old)));
                }}
              />
            </label>
          ))}
        </details>
        <button className="buy" type="button" onClick={buy}>
          Fire it <b>{euro(price(shape, glaze))}</b>
        </button>
      </div>
    </div>
  );
}
