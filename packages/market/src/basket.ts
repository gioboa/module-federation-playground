import { read, write } from "./storage.ts";

export interface Item {
  /** Two items with the same id are the same goods, and add up. */
  id: string;
  stall: string;
  title: string;
  detail: string;
  /** Price of one, in cents. */
  price: number;
  quantity: number;
  /** An image URL. */
  picture: string;
  /** Anything the stall wants to remember about it. */
  data?: Record<string, string | number>;
}

const KEY = "bancarelle:basket";

export function createBasket() {
  let items: readonly Item[] = restore(read(KEY));
  const listeners = new Set<() => void>();

  function show(next: readonly Item[]) {
    items = next;
    for (const listener of [...listeners]) listener();
  }

  function change(next: readonly Item[]) {
    write(KEY, next);
    show(next);
  }

  // Another tab on the same street shares the basket.
  globalThis.window?.addEventListener("storage", (event) => {
    if (event.key === KEY || event.key === null) show(restore(read(KEY)));
  });

  return {
    /** The same array until something changes, as useSyncExternalStore wants. */
    items: () => items,
    count: () => items.reduce((sum, item) => sum + item.quantity, 0),
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    add(item: Omit<Item, "quantity">, quantity = 1) {
      const known = items.some(({ id }) => id === item.id);
      change(
        known
          ? items.map((old) => (old.id === item.id ? { ...item, quantity: old.quantity + quantity } : old))
          : [...items, { ...item, quantity }],
      );
    },
    setQuantity(id: string, quantity: number) {
      change(
        quantity > 0
          ? items.map((item) => (item.id === id ? { ...item, quantity } : item))
          : items.filter((item) => item.id !== id),
      );
    },
    clear: () => change([]),
  };
}

/** Keeps the items that still make sense, whatever was saved. */
export function restore(saved: unknown): Item[] {
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (item) =>
      item !== null &&
      typeof item === "object" &&
      ["id", "stall", "title", "detail", "picture"].every((key) => typeof item[key] === "string") &&
      Number.isInteger(item.price) &&
      item.price >= 0 &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0,
  );
}

export type Basket = ReturnType<typeof createBasket>;
export const basket = createBasket();
