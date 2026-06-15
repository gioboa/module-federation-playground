const FLAG = "passaggio:canary";

export function isCanary() {
  try {
    return localStorage.getItem(FLAG) === "on";
  } catch {
    return false;
  }
}

/** Entries are resolved when the page starts, so switching needs a reload. */
export function setCanary(on: boolean) {
  localStorage.setItem(FLAG, on ? "on" : "off");
  location.reload();
}
