import m from "mithril";
import styles from "./road-closed.module.css";

export const roadClosed = (name: string, retry: () => void) =>
  m("section[role=alert]", { class: styles.closed }, [
    m("svg[viewBox='0 0 100 100'][aria-hidden=true]", [
      m("circle[cx=50][cy=50][r=48]"),
      m("rect[x=18][y=41][width=64][height=18]"),
    ]),
    m("div", [
      m("h1", `${name} is closed`),
      m("p", "This part of the site could not be loaded. Your trip is safe, and the other exits are open."),
      m("button[type=button]", { onclick: retry }, "Try again"),
    ]),
  ]);
