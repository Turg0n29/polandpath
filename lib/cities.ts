export const citySlugs = [
  "warsaw",
  "krakow",
  "lodz",
  "wroclaw",
  "poznan",
  "gdansk",
  "szczecin",
  "bydgoszcz",
  "torun",
  "lublin",
  "katowice",
  "bialystok",
  "kielce",
  "rzeszow",
  "olsztyn",
  "opole",
  "zielona-gora",
  "gorzow",
] as const;

export type CitySlug = (typeof citySlugs)[number];

export function isCitySlug(value: string): value is CitySlug {
  return (citySlugs as readonly string[]).includes(value);
}
