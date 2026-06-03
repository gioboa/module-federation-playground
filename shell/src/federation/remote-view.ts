import type { Mount } from "@casello/trip";
import m from "mithril";
import type { Exit } from "../routes.ts";
import { roadClosed } from "../views/road-closed.ts";
import { load } from "./load.ts";
import { MountPoint } from "./mount-point.ts";

type Exposed = { mount: Mount } | { default: m.Component };

/** Renders a remote, whether it exposes a Mithril component or a mount function. */
export function RemoteView({ attrs: { exit } }: m.Vnode<{ exit: Exit }>): m.Component<{ exit: Exit }> {
  let exposed: Exposed | undefined;
  let failed = false;

  async function open() {
    failed = false;
    try {
      exposed = await load<Exposed>(exit.remote);
    } catch (error) {
      console.warn(`${exit.remote} did not load`, error);
      failed = true;
    }
    m.redraw();
  }

  return {
    oninit: () => void open(),
    view() {
      if (failed) return roadClosed(exit.label, open);
      if (!exposed) return m("p.loading[role=status]", `Loading ${exit.label.toLowerCase()}`);
      return "mount" in exposed ? m(MountPoint, { mount: exposed.mount }) : m(exposed.default);
    },
  };
}
