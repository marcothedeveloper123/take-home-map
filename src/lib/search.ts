/** Other names people type, including what a country calls itself. */
const ALSO: Record<string, string> = {
  AL: "shqiperia", AT: "osterreich", BE: "belgie belgique", BA: "bosna", BG: "balgariya", HR: "hrvatska", CY: "kypros kibris",
  CZ: "czech republic cesko", DK: "danmark", EE: "eesti", FI: "suomi", DE: "deutschland", EL: "ellada hellas", HU: "magyarorszag",
  IS: "island", IE: "eire", IT: "italia", LV: "latvija", LT: "lietuva", LU: "letzebuerg", NL: "holland nederland",
  MK: "macedonia makedonija", NO: "norge", PL: "polska", RS: "srbija", SK: "slovensko", SI: "slovenija", ES: "espana", SE: "sverige",
  CH: "schweiz suisse svizzera", UK: "great britain england scotland wales northern ireland gb",
};

/** Countries in and around Europe that the map has no figure for. */
const BY_CODE: Record<string, string> = {
  AD: "Andorra", AM: "Armenia", AZ: "Azerbaijan", BY: "Belarus", GE: "Georgia", XK: "Kosovo", LI: "Liechtenstein", MD: "Moldova",
  MC: "Monaco", ME: "Montenegro", RU: "Russia", SM: "San Marino", TR: "Turkey", UA: "Ukraine",
};
const NOT_YET = Object.values(BY_CODE);
const NOT_YET_ALSO: Record<string, string> = { turkiye: "Turkey", ukraina: "Ukraine", crnagora: "Montenegro" };

export const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/ø/gi, "o").replace(/ß/g, "ss").toLowerCase().trim();

/** True when what was typed starts any word of the country's name or its other names. */
export function matches(code: string, name: string, typed: string): boolean {
  const t = fold(typed);
  const words = `${fold(name)} ${ALSO[code] ?? ""}`;
  return !t || words.startsWith(t) || words.includes(` ${t}`);
}

/** A country we know but have no figure for, from its name or the code in an address. */
export function notOnMap(typed: string): string | undefined {
  if (BY_CODE[typed]) return BY_CODE[typed];
  const t = fold(typed).replace(/\s+/g, "");
  if (t.length < 3) return undefined;
  const other = Object.keys(NOT_YET_ALSO).find((k) => k.startsWith(t));
  return NOT_YET.find((n) => fold(n).replace(/\s+/g, "").startsWith(t)) ?? (other && NOT_YET_ALSO[other]);
}
