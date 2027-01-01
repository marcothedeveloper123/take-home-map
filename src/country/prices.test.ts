import { expect, it } from "vitest";
import { atEuPrices, changeWorking, published, takeHome } from "../lib/pay.ts";
import { areaIn, fixedAreas, liveAreas } from "../testing/figures.ts";
import { buys, joined, mapFigure, priceSentence } from "./prices.ts";

const area = areaIn(fixedAreas);

it("joins the two numbers in one sentence, for cheaper, dearer and about equal prices", () => {
  expect(joined(area("CZ"))).toBe("Prices in Czechia are 10% below the EU average, so €1,430 buys what €1,590 buys in an average EU country.");
  expect(joined(area("CH"))).toBe("Prices in Switzerland are 75% above the EU average, so €6,260 buys only what €3,580 buys in an average EU country.");
  expect(joined(area("IT"))).toBe("Prices in Italy are close to the EU average, so about €2,090 buys what about €2,130 buys in an average EU country.");
  expect(joined(area("PT"))).toContain("so €1,140 to €1,330 buys what €1,330 to €1,550 buys");
  expect(joined(area("NL"))).toMatch(/^Prices in the Netherlands are 16% above/);
});
it("never says that a price level is 0% away, and never prints the halfway value of a range", () => {
  for (const a of liveAreas) {
    expect(joined(a), a.code).not.toMatch(/ [0-2]% |undefined|NaN/);
    if (published(a).kind === "disagree") expect(mapFigure(a), a.code).toHaveLength(2);
  }
});
it("can be worked out again from the words, for every source and for a reader's own figure", () => {
  for (const a of liveAreas)
    for (const s of a.sources) {
      const by = Number(priceSentence(a, s).find((p) => p.key === "prices")!.text);
      expect(takeHome(s) / by, a.code).toBeCloseTo(atEuPrices(takeHome(s), a), 1);
    }
  const own = changeWorking(area("PT"), { amount: 958.8, payments: 14, basis: "gross", year: 2025 })!;
  expect(priceSentence(area("PT"), own, true).map((p) => p.text).join("")).toBe("That gives €878 a month after tax. Prices in Portugal are 14% below the EU average, so divide by 0.859. It buys what €1,022 buys at EU-average prices.");
  expect(buys(area("PT"), own, true)).toBe("€1,022");
});
