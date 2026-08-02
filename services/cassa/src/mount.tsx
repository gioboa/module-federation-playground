import type { Mount } from "@bancarelle/market";
import { createRoot } from "react-dom/client";
import { Till } from "./Till.tsx";
import "./cassa.css";

export const mount: Mount = (element) => {
  const root = createRoot(element);
  root.render(<Till />);
  return () => root.unmount();
};
