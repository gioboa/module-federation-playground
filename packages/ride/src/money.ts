const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

/** Money is kept in whole cents to avoid rounding drift. */
export const formatMoney = (cents: number) => euros.format(cents / 100);
