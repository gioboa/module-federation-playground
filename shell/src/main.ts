import "@fontsource/overpass/500.css";
import "@fontsource/overpass/600.css";
import "@fontsource/overpass/700.css";
import "@fontsource/overpass/800.css";
import "./styles/base.css";
import { trip } from "@casello/trip";
import m from "mithril";
import { App } from "./app.ts";

m.mount(document.getElementById("root")!, App);

// Changes made by any remote redraw the shell, and the garage inside it.
trip.subscribe(() => m.redraw());
window.addEventListener("hashchange", () => m.redraw());
