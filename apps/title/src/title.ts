import type { Mount } from "@colossi/arena";
import { createApp } from "vue";
import Title from "./Title.vue";

export const mount: Mount = (element) => {
  const app = createApp(Title);
  app.mount(element);
  return () => app.unmount();
};
