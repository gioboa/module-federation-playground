import "@fontsource/familjen-grotesk/500.css";
import "@fontsource/familjen-grotesk/600.css";
import "@fontsource/familjen-grotesk/700.css";
import "./styles/base.css";
import { ride } from "@passaggio/ride";
import m from "mithril";
import { App } from "./app.ts";

m.mount(document.getElementById("root")!, App);

// Changes made by any remote, or by time, redraw the shell and the garage in it.
ride.subscribe(() => m.redraw());
