import { app, remotes, shared } from "../federation.js";
export default app("shell", 5173, {
  remotes,
  shared,
  shareStrategy: "loaded-first",
});
