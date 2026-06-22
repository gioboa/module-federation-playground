export type Pricing = typeof import("pricing/quote");

/** Loads the nested remote. Rides can still be planned while prices are missing. */
export async function loadPricing(): Promise<Pricing | undefined> {
  try {
    return await import("pricing/quote");
  } catch (error) {
    console.warn("Prices did not load", error);
    return undefined;
  }
}
