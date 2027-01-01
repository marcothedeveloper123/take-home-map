import { describe, expect, it } from "vitest";
import { changedValue } from "../lib/pay.ts";
import { areaIn, fixedAreas, liveAreas } from "../testing/figures.ts";
import { basesFor, readDraft, startDraft, yearsFor } from "./draft.ts";

const area = areaIn(fixedAreas);
const typed = (code: string, more: object) => readDraft(area(code), { ...startDraft(area(code)), ...more });

describe("what the reader types", () => {
  it("needs only the amount for Portugal", () => {
    const r = typed("PT", { amount: "958.80" });
    expect("change" in r && changedValue(area("PT"), r.change)).toBeCloseTo(878, 0);
  });
  it.each(liveAreas.map((a) => [a.code, a] as const))("%s can be changed in every setting it offers", (_, a) => {
    for (const basis of basesFor(a))
      for (const year of yearsFor(a))
        for (const period of ["month", "year"] as const) {
          const local = 24_000 * a.sources[0]!.rate;
          const amount = String(Math.round(period === "year" ? local : local / 12));
          expect(readDraft(a, { ...startDraft(a), amount, basis, year, period })).toHaveProperty("change");
        }
  });
  it("takes only an after-tax figure for Serbia", () => expect(basesFor(area("RS"))).toEqual(["net"]));
  it("says which field is wrong", () => {
    expect(typed("PT", { amount: "" })).toEqual({ empty: true });
    expect(typed("PT", { amount: "about 900" })).toHaveProperty("field", "amount");
    expect(typed("PT", { amount: "95880000" })).toHaveProperty("field", "amount");
    expect(typed("PT", { amount: "900", payments: "30" })).toHaveProperty("field", "payments");
    expect(typed("PT", { amount: "900", payments: "× 14" })).toHaveProperty("change.payments", 14);
  });
  it("shows a change from a link as it was typed", () => {
    const d = startDraft(area("PT"), { amount: 15900, payments: 1, basis: "gross", year: 2024 });
    expect(d).toEqual({ amount: "15,900", payments: "14", period: "year", basis: "gross", year: 2024 });
    expect(readDraft(area("PT"), d)).toEqual({ change: { amount: 15900, payments: 1, basis: "gross", year: 2024 } });
  });
});
