const format = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

/** Prices are whole cents everywhere. */
export const euro = (cents: number) => format.format(cents / 100);
