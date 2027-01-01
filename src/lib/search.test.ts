import { expect, it } from "vitest";
import { matches, notOnMap } from "./search.ts";

it("finds a country by its start, a later word, an accent or its own name", () => {
  for (const t of ["", "ger", "GERMANY ", "deutsch"]) expect(matches("DE", "Germany", t), t).toBe(true);
  expect(matches("BA", "Bosnia and Herzegovina", "herz")).toBe(true);
  expect(matches("AT", "Austria", "Öster")).toBe(true);
  expect(matches("DE", "Germany", "many")).toBe(false);
});

it("knows a country the map doesn't have from a word that is no country", () => {
  expect([notOnMap("Ukraine"), notOnMap("Türkiye"), notOnMap("ukr")]).toEqual(["Ukraine", "Turkey", "Ukraine"]);
  expect([notOnMap("qwerty"), notOnMap("u")]).toEqual([undefined, undefined]);
});
