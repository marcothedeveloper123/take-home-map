import { expect, it } from "vitest";
import { areaIn, fixedAreas, liveAreas } from "../testing/figures.ts";
import { spread, spreadWords } from "./spread.ts";

it("says how far apart pay is in the EU, before and after prices", () => {
  expect(spreadWords(fixedAreas)).toBe("Within the EU, the highest typical pay is 4.7 times the lowest. After adjusting for prices, it’s 2.5 times.");
});
it("stays true: prices bring the countries of the EU closer together", () => {
  const { pay, buys } = spread(liveAreas);
  expect(buys).toBeLessThan(pay);
  expect(Number(buys.toFixed(1))).toBeLessThan(Number(pay.toFixed(1)));
});
it("leaves out countries outside the EU", () => {
  const outside = { ...areaIn(fixedAreas)("CH"), prices: 1 };
  expect(spread([...fixedAreas.filter((a) => a.code !== "CH"), outside])).toEqual(spread(fixedAreas));
});
