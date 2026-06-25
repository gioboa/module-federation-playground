import m from "mithril";
import styles from "./offline.module.css";

export const offline = (name: string, retry: () => void) =>
  m("div[role=alert]", { class: styles.offline }, [
    m("p", `${name} could not be loaded. Your ride is safe.`),
    m("button[type=button]", { onclick: retry }, "Try again"),
  ]);
