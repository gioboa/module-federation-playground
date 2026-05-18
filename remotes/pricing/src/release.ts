declare const __RELEASE__: "stable" | "canary" | undefined;

/** Replaced at build time. Unit tests run the source, where it is undefined. */
export const release = typeof __RELEASE__ === "undefined" ? "stable" : __RELEASE__;
