import { createApp } from "vue";
import { atom } from "nanostores";
import Plot from "./Plot.vue";
export { atom };
export function mount(node, store) {
  const app = createApp(Plot, { store });
  app.mount(node);
  return () => app.unmount();
}
