import "@fontsource/bowlby-one";
import "@fontsource-variable/lexend";
import "./style.css";
import type { UiModule } from "@colossi/arena";
import { play } from "./play.ts";
import { loadFrom, type Roster } from "./remotes.ts";

const canvas = document.querySelector<HTMLCanvasElement>("#stage")!;
const notice = document.querySelector<HTMLElement>("#notice")!;
