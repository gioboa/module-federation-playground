import m from "mithril";

interface Attrs {
  mount: (element: HTMLElement, options?: object) => () => void;
  options?: object;
}

/** Hosts a remote that renders itself. Mithril never touches its children. */
export function MountPoint(): m.Component<Attrs> {
  let unmount = () => {};
  return {
    oncreate({ dom, attrs }) {
      unmount = attrs.mount(dom as HTMLElement, attrs.options);
    },
    onremove: () => unmount(),
    view: () => m("div.mount"),
  };
}
