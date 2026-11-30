import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";

/** For hosts that do not know React. Returns how to take it away again. */
export function mount(host: HTMLElement, content: ReactNode) {
  const root = createRoot(host);
  root.render(content);
  return () => root.unmount();
}
