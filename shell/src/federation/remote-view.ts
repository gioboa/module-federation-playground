import type { Mount } from "@passaggio/ride";
import m from "mithril";
import { offline } from "../views/offline.ts";
import { load } from "./load.ts";
import { MountPoint } from "./mount-point.ts";

type Exposed = { mount: Mount } | { default: m.Component };

interface Attrs {
  /** Exposed module, such as "map/mount". */
  remote: string;
  /** What is missing when it fails, such as "The map". */
  name: string;
  options?: object;
}

/** Renders a remote, whether it exposes a Mithril component or a mount function. */
export function RemoteView({ attrs: { remote } }: m.Vnode<Attrs>): m.Component<Attrs> {
  let exposed: Exposed | undefined;
  let failed = false;

  async function open() {
    failed = false;
    try {
      exposed = await load<Exposed>(remote);
    } catch (error) {
      console.warn(`${remote} did not load`, error);
      failed = true;
    }
    m.redraw();
  }

  return {
    oninit: () => void open(),
    view({ attrs: { name, options } }) {
      if (failed) return offline(name, open);
      if (!exposed) return null;
      return "mount" in exposed
        ? m(MountPoint, { mount: exposed.mount, options })
        : m(exposed.default);
    },
  };
}
