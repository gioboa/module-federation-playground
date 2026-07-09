const KEY = "bancarelle:guests";

/** Stalls that the visitor invited, remembered between visits. */
export const guests = {
  list(): string[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      return Array.isArray(saved) ? saved.filter((address) => typeof address === "string") : [];
    } catch {
      return [];
    }
  },
  add: (address: string) => save([...new Set([...guests.list(), address])]),
  remove: (address: string) => save(guests.list().filter((other) => other !== address)),
};

function save(addresses: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(addresses));
  } catch {
    // The stall stays until the page is closed.
  }
}
