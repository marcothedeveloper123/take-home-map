/**
 * The time zones of the countries on the map, with the older names some devices still give.
 * Islands and overseas parts count with their country. Places that govern themselves, such as Jersey, the Faroe Islands
 * and Greenland, have pay figures of their own, so they are left out.
 */
const ZONES: Record<string, string> = {
  AL: "Europe/Tirane",
  AT: "Europe/Vienna",
  BE: "Europe/Brussels",
  BA: "Europe/Sarajevo",
  BG: "Europe/Sofia",
  HR: "Europe/Zagreb",
  CY: "Asia/Nicosia Europe/Nicosia Asia/Famagusta",
  CZ: "Europe/Prague",
  DK: "Europe/Copenhagen",
  EE: "Europe/Tallinn",
  FI: "Europe/Helsinki Europe/Mariehamn",
  FR: "Europe/Paris America/Guadeloupe America/Martinique America/Cayenne Indian/Reunion Indian/Mayotte",
  DE: "Europe/Berlin Europe/Busingen",
  EL: "Europe/Athens",
  HU: "Europe/Budapest",
  IS: "Atlantic/Reykjavik Iceland",
  IE: "Europe/Dublin Eire",
  IT: "Europe/Rome",
  LV: "Europe/Riga",
  LT: "Europe/Vilnius",
  LU: "Europe/Luxembourg",
  MT: "Europe/Malta",
  NL: "Europe/Amsterdam America/Kralendijk",
  MK: "Europe/Skopje",
  NO: "Europe/Oslo Arctic/Longyearbyen Atlantic/Jan_Mayen",
  PL: "Europe/Warsaw Poland",
  PT: "Europe/Lisbon Atlantic/Madeira Atlantic/Azores Portugal",
  RO: "Europe/Bucharest",
  RS: "Europe/Belgrade",
  SK: "Europe/Bratislava",
  SI: "Europe/Ljubljana",
  ES: "Europe/Madrid Atlantic/Canary Africa/Ceuta",
  SE: "Europe/Stockholm",
  CH: "Europe/Zurich",
  UK: "Europe/London Europe/Belfast GB GB-Eire",
};

const COUNTRY = new Map(Object.entries(ZONES).flatMap(([code, zones]) => zones.split(" ").map((zone) => [zone, code] as const)));

/** Shown to everybody whose time zone belongs to no country on the map. */
export const ELSEWHERE = "DE";

export const countryOf = (zone: string | undefined) => COUNTRY.get(zone ?? "") ?? ELSEWHERE;

/** The device's own setting, read on the device. It is neither sent nor stored. */
export function zoneHere(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}
