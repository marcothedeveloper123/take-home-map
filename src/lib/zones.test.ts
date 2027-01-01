import { afterEach, describe, expect, it, vi } from "vitest";
import { liveAreas } from "../testing/figures.ts";
import { countryOf, ELSEWHERE, zoneHere } from "./zones.ts";

afterEach(() => vi.restoreAllMocks());

describe("the country raised when the map opens", () => {
  it.each([
    ["Europe/Lisbon", "PT"], ["Atlantic/Madeira", "PT"], ["Atlantic/Azores", "PT"], ["Portugal", "PT"],
    ["Atlantic/Canary", "ES"], ["Africa/Ceuta", "ES"], ["Europe/Malta", "MT"], ["Europe/Athens", "EL"],
    ["Europe/London", "UK"], ["Europe/Belfast", "UK"], ["GB", "UK"], ["Eire", "IE"], ["Iceland", "IS"], ["Poland", "PL"],
    ["Asia/Nicosia", "CY"], ["Europe/Nicosia", "CY"], ["Europe/Busingen", "DE"], ["Arctic/Longyearbyen", "NO"],
    ["Europe/Mariehamn", "FI"], ["Indian/Reunion", "FR"],
  ])("%s is %s", (zone, code) => expect(countryOf(zone)).toBe(code));

  it.each(["Europe/Kyiv", "Europe/Kiev", "Europe/Podgorica", "America/Sao_Paulo", "Asia/Tokyo", "UTC", "CET", "Etc/Unknown", "", "constructor", undefined])("%s is Germany", (zone) => expect(countryOf(zone)).toBe("DE"));

  it("covers every country on the map, and no other", () => {
    const zones = [...Intl.supportedValuesOf("timeZone"), "Europe/Berlin"];
    expect([...new Set(zones.map(countryOf))].sort()).toEqual(liveAreas.map((a) => a.code).sort());
  });
  it("is Germany when the device gives no time zone", () => {
    vi.spyOn(Intl, "DateTimeFormat").mockImplementation(() => { throw new Error("none"); });
    expect(countryOf(zoneHere())).toBe(ELSEWHERE);
  });
});
