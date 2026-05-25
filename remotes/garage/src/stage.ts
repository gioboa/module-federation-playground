import type { CarId } from "@casello/trip";
import m from "mithril";
import styles from "./showroom.module.css";
import type { Studio } from "./studio/studio.ts";

interface Attrs {
  car: CarId;
  paint: string;
  hour: number;
}

/** Bridges Mithril and Three.js: redraws only pass new attributes on. */
export function Stage(): m.Component<Attrs> {
  let studio: Studio | undefined;
  let removed = false;
  let failed = false;
  let shown: Partial<Attrs> = {};

  function sync(attrs: Attrs) {
    if (!studio) return;
    if (attrs.car !== shown.car) studio.setCar(attrs.car, attrs.paint);
    studio.setPaint(attrs.paint);
    studio.setHour(attrs.hour);
    shown = { ...attrs };
  }

  return {
    async oncreate({ dom, attrs }) {
      try {
        // Three.js is a separate chunk, so the controls do not wait for it.
        const { createStudio } = await import("./studio/studio.ts");
        if (removed) return;
        studio = createStudio(dom as HTMLCanvasElement);
        sync(attrs);
      } catch (error) {
        console.warn("The 3D view did not start", error);
        failed = true;
      }
      m.redraw();
    },
    onupdate: ({ attrs }) => sync(attrs),
    onremove() {
      removed = true;
      studio?.dispose();
    },
    view: () =>
      failed
        ? m("p", { class: styles.fallback }, "The 3D view needs WebGL 2, which is not available here.")
        : m("canvas", {
            class: styles.stage,
            "data-ready": studio ? "" : undefined,
            role: "img",
            "aria-label": "3D view of the car. Drag to turn it.",
          }),
  };
}
