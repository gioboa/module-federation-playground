import { basket, clock, euro, formatTime, type Item } from "@bancarelle/market";
import { bill, type Bill } from "offers/prices";
import { useState, useSyncExternalStore } from "react";

interface Paid {
  items: readonly Item[];
  bill: Bill;
  time: string;
}

export function Till() {
  const items = useSyncExternalStore(basket.subscribe, basket.items);
  const [paid, setPaid] = useState<Paid>();

  if (paid) return <Receipt {...paid} />;
  if (items.length === 0) {
    return (
      <div className="cassa">
        <h2>Your basket is empty</h2>
        <p>Every stall on the street puts its goods in here.</p>
      </div>
    );
  }
