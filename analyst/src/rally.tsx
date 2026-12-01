import "./rally.css";
import { LABELS, tape } from "@vetro/court";
import { useEffect, useRef } from "react";
import { draw, spanOf } from "./draw.ts";
import { mount } from "./mount.tsx";

const STEPS = 1000;

/** The rally as a line. Pull it, and the match goes back to that moment. */
function RallyLine() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const held = useRef(false);

  useEffect(
    () =>
      tape.onFrame((time) => {
        const { rally, live, contact } = tape;
        if (!rally || !canvas.current || !slider.current) return;
        draw(canvas.current, rally, time, live);
        if (held.current) return;
        const { start, scale } = spanOf(rally, live);
        slider.current.value = String(((time - start) / scale) * STEPS);
        const text = contact ? `${LABELS[contact.shot]} by ${contact.slot.card.name}` : "Before the serve";
        if (slider.current.getAttribute("aria-valuetext") !== text) slider.current.setAttribute("aria-valuetext", text);
      }),
    [],
  );
