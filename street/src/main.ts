import "@fontsource/shrikhand";
import "@fontsource-variable/instrument-sans";
import "./styles/base.css";
import "./styles/sky.css";
import "./styles/stall.css";
import "./styles/till.css";
import { startDay } from "./day.ts";
import { buildHouses } from "./houses.ts";
import { openStreet, walkWithWheel } from "./street.ts";
import { wireTill } from "./till.ts";

buildHouses();
startDay();
wireTill();
walkWithWheel();
void openStreet();
