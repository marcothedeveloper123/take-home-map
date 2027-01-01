import { expect, it } from "vitest";
import { areaIn, fixedAreas } from "../testing/figures.ts";
import { listNumber, ten } from "./format.ts";
import { changedValue, published, takeHome } from "./pay.ts";
import { rank } from "./rank.ts";
import type { Change } from "./types.ts";

const area = areaIn(fixedAreas);
const place = (code: string) => rank(fixedAreas).find((r) => r.area.code === code)!.place;
const reader: Change = { amount: 958.8, payments: 14, basis: "gross", year: 2025 };

it("Cyprus's lower figure uses the tax at its own pay level", () => {
  expect(takeHome(area("CY").sources[1]!)).toBeCloseTo(1708.875, 3);
  expect([listNumber(published(area("CY"))), place("CY")]).toEqual(["€1,900–2,190", 17]);
});
it("Serbia takes an after-tax figure only", () => {
  const c: Change = { amount: 90000, payments: 12, basis: "gross", year: 2025 };
  expect(changedValue(area("RS"), c)).toBeUndefined();
  expect(changedValue(area("RS"), { ...c, basis: "net" })).toBeCloseTo(90000 / 117.2026, 6);
});
it("France taxes a full before-tax figure at the survey's share", () => {
  expect(area("FR").readerKept).toEqual({ gross: 0.746, partly: 0.953, net: 1 });
});
it("an older or foreign figure is raised and exchanged", () => {
  const older = changedValue(area("PT"), { amount: 15900, payments: 1, basis: "gross", year: 2024 });
  expect(older).toBeCloseTo((15900 * 1.0488 * 0.785) / 12, 6);
  const forint = changedValue(area("HU"), { ...reader, amount: 520000, payments: 12 });
  expect(forint).toBeCloseTo(((520000 * 12) / 397.77) * (0.665 / 12), 6);
});
it("ranks on unrounded numbers when two round alike", () => {
  const twin = structuredClone(area("HR"));
  twin.code = "XX";
  twin.sources[0]!.amount *= 1.0001;
  expect(ten(published(twin).value)).toBe(ten(published(area("HR")).value));
  expect(rank([area("HR"), twin]).map((r) => r.area.code)).toEqual(["XX", "HR"]);
});
