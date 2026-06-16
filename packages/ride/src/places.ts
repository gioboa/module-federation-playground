import { at } from "./city.ts";

export interface Place {
  name: string;
  detail: string;
  junction: number;
}

export const PLACES: Place[] = [
  { name: "Stazione Centrale", detail: "Trains and trams", junction: at(5, 1) },
  { name: "Piazza del Duomo", detail: "Old town", junction: at(5, 4) },
  { name: "Mercato Coperto", detail: "Food market", junction: at(3, 2) },
  { name: "Università", detail: "Main campus", junction: at(1, 1) },
  { name: "Giardini", detail: "East gate of the park", junction: at(4, 6) },
  { name: "Teatro Nuovo", detail: "Opera and concerts", junction: at(6, 7) },
  { name: "Porto Vecchio", detail: "Bars by the river", junction: at(8, 5) },
  { name: "Ospedale", detail: "Main entrance", junction: at(10, 2) },
  { name: "Stadio", detail: "North stand", junction: at(10, 7) },
  { name: "Aeroporto", detail: "Departures", junction: at(12, 0) },
];

export const placeAt = (junction: number) => PLACES.find((place) => place.junction === junction);
