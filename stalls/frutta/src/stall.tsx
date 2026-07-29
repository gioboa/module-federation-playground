import type { Mount } from "@bancarelle/market";
import { render } from "solid-js/web";
import { Frutta } from "./Frutta.tsx";

export const mount: Mount = (element) => render(() => <Frutta />, element);
