import type { Mount } from "@casello/trip";
import m from "mithril";

/** Hosts a remote that renders itself. Mithril never touches its children. */
export function MountPoint(): m.Component<{ mount: Mount }> {
  let unmount = () => {};
  return {
    oncreate({ dom, attrs }) {
      unmount = attrs.mount(dom as HTMLElement);
    },
    onremove: () => unmount(),
    view: () => m("div"),
  };
}
