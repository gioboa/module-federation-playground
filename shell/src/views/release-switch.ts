import m from "mithril";
import { isCanary, setCanary } from "../federation/canary.ts";
import styles from "./release-switch.module.css";

/** Lets anyone try the next pricing release without a deployment. */
export const releaseSwitch = () =>
  m("label", { class: styles.release }, [
    m("input[type=checkbox]", {
      checked: isCanary(),
      onchange: (event: Event) => setCanary((event.target as HTMLInputElement).checked),
    }),
    "Try the next price list: no one-way fee, 15% off electric cars",
  ]);
