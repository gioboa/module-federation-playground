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
