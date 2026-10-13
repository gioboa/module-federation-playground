import "@fontsource-variable/host-grotesk";
import "./style.css";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";

createRoot(document.getElementById("foyer")!).render(<App />);
