const euros = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
const whole = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

/** Money is kept in whole cents to avoid rounding drift. */
export const formatMoney = (cents: number) => euros.format(cents / 100);
export const formatRounded = (cents: number) => whole.format(cents / 100);
