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

  const total = bill(items);
  const pay = () => {
    setPaid({ items, bill: total, time: formatTime(clock.now()) });
    basket.clear();
  };

  return (
    <div className="cassa">
      <h2>Your basket</h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <img src={item.picture} alt="" width="64" height="64" />
            <div>
              <b>{item.title}</b>
              <p>{item.detail}</p>
              <div className="cassa-quantity" role="group" aria-label={`Quantity of ${item.title}`}>
                <button type="button" aria-label="One less" onClick={() => basket.setQuantity(item.id, item.quantity - 1)}>−</button>
                <span>{item.quantity}</span>
                <button type="button" aria-label="One more" onClick={() => basket.setQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
            </div>
            <span className="cassa-price">{euro(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <Sum bill={total} />
      {total.next && (
        <p className="cassa-next">
          Buy from {total.next.missing} more {total.next.missing === 1 ? "stall" : "stalls"} and the street takes {total.next.percent}% off.
        </p>
      )}
      <button className="cassa-pay" type="button" onClick={pay}>Pay {euro(total.total)}</button>
    </div>
  );
}

function Sum({ bill }: { bill: Bill }) {
  return (
    <dl>
      {bill.percent > 0 && (
        <>
          <dt>Subtotal</dt>
          <dd>{euro(bill.subtotal)}</dd>
          <dt>Street discount, {bill.percent}%</dt>
          <dd>−{euro(bill.discount)}</dd>
        </>
      )}
      <dt className="cassa-total">Total</dt>
      <dd className="cassa-total">{euro(bill.total)}</dd>
    </dl>
  );
}
