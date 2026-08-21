export interface Progress {
  beaten: string[];
  weapon: string;
  best: Record<string, number>;
  /** Addresses of giants that the player summoned. */
  summoned: string[];
  assist: boolean;
  sound: boolean;
}

const KEY = "colossi";
const strings = (value: unknown) => (Array.isArray(value) ? value.filter((one) => typeof one === "string") : []);
