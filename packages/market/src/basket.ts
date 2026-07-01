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
