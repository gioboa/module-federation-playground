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
