import { findPath, PLACES } from "@passaggio/ride";

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Places that match, nearest first. Accents do not matter: "universita" works. */
export function search(text: string, from: number, exclude: number | null) {
  return PLACES.filter(
    ({ name, detail, junction }) => junction !== exclude && plain(`${name} ${detail}`).includes(plain(text.trim())),
  )
    .map((place) => ({ ...place, km: findPath(from, place.junction).km }))
    .sort((a, b) => a.km - b.km);
}
