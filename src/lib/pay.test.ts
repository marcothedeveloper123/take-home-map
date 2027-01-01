import { describe, expect, it } from "vitest";
import { areaIn, fixedAreas } from "../testing/figures.ts";
import { listNumber, spoken, spokenOnPage } from "./format.ts";
import { changedValue, figure, gap, homeOf, published, takeHome } from "./pay.ts";
import { countKinds, move, rank } from "./rank.ts";
import type { Change, Changes } from "./types.ts";

const area = areaIn(fixedAreas);
const pay = (code: string) => area(code).sources.map(takeHome);
const place = (code: string, c: Changes = {}) => rank(fixedAreas, c).find((r) => r.area.code === code)!.place;
const reader: Change = { amount: 958.8, payments: 14, basis: "gross", year: 2025 };

describe("the plan's reference numbers", () => {
  it("Portugal has two figures", () => {
    expect(pay("PT")[0]).toBeCloseTo(1139.71, 2);
    expect(pay("PT")[1]).toBeCloseTo(1329.2, 2);
    expect(spoken(published(area("PT")))).toBe("€1,330 to €1,550");
    expect(spoken(homeOf(published(area("PT"))))).toBe("€1,140 to €1,330");
    expect(place("PT")).toBe(27);
  });
  it("a reader's €958.80 buys €1,022 and moves Portugal to 34th, between Serbia and Albania", () => {
    expect(changedValue(area("PT"), reader)).toBeCloseTo(878.1, 2);
    expect(spoken(figure(area("PT"), { PT: reader }))).toBe("€1,022");
    expect(spoken(homeOf(figure(area("PT"), { PT: reader })))).toBe("€878");
    const order = rank(fixedAreas, { PT: reader }).map((r) => r.area.code);
    expect(order.slice(32)).toEqual(["RS", "PT", "AL"]);
    expect(move(fixedAreas, { PT: reader }, "PT")).toMatchObject({ from: 27, to: 34, passed: [{ code: "LV" }, { code: "BG" }, { code: "BA" }, { code: "RO" }, { code: "HU" }, { code: "MK" }, { code: "RS" }] });
  });
  it("Latvia keeps its exact value on its page only", () => {
    const f = published(area("LV"));
    expect([spokenOnPage(area("LV"), f), listNumber(f), place("LV")]).toEqual(["€1,117", "€1,340", 28]);
  });
  it("Romania is an estimate", () => {
    expect(pay("RO")[0]).toBeCloseTo(854.82, 2);
    expect([listNumber(published(area("RO"))), place("RO")]).toEqual(["~€1,300", 31]);
  });
  it("France shows one figure at a gap of 7.8%", () => {
    const [a = 0, b = 0] = pay("FR");
    expect(a).toBeCloseTo(2132.81, 2);
    expect(b).toBeCloseTo(2298.31, 2);
    expect(gap(a, b)).toBeCloseTo(0.078, 3);
    expect([spoken(published(area("FR"))), place("FR")]).toEqual(["€1,910", 18]);
  });
  it("Hungary is under the limit and Estonia over it", () => {
    expect(gap(...(pay("HU") as [number, number]))).toBeCloseTo(0.091, 3);
    expect(gap(...(pay("EE") as [number, number]))).toBeCloseTo(0.105, 3);
    expect(spoken(published(area("HU")))).toBe("€1,200");
    expect(spoken(published(area("EE")))).toBe("€1,410 to €1,550");
  });
  it("counts 18 clear, 5 that disagree and 12 estimates", () => {
    expect(countKinds(fixedAreas)).toEqual({ clear: 18, disagree: 5, estimate: 12 });
  });
});
