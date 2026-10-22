import type { Mount } from "@controcampo/projector";
import { type Component, createApp } from "vue";

export const mounts = (component: Component): Mount => (element) => {
  const app = createApp(component);
  app.mount(element);
  return () => app.unmount();
};
