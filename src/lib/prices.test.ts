import { expect, it } from "vitest";
import { areaIn, fixedAreas } from "../testing/figures.ts";
import { atEuPrices, published, takeHome } from "./pay.ts";
import { rank } from "./rank.ts";

const area = areaIn(fixedAreas);
const place = (code: string) => rank(fixedAreas).find((r) => r.area.code === code)!.place;

it("prices change what pay buys, by the formula in docs/method.md", () => {
  const buys = Object.fromEntries(fixedAreas.map((a) => [a.code, Math.round((takeHome(a.sources[0]!) / a.prices) * 100)]));
  expect(buys).toMatchObject({ CH: 3581, LU: 2968, DE: 2689, ES: 2136, FR: 1908, PL: 1672, CZ: 1588, LV: 1338, HU: 1204, AL: 746, PT: 1327 });
  expect(atEuPrices(takeHome(area("PT").sources[1]!), area("PT"))).toBeCloseTo(1547.4, 1);
  expect([place("DE"), place("PL")]).toEqual([5, 20]);
  for (const a of fixedAreas) {
    const f = published(a);
    for (const end of ["low", "high", "value"] as const) expect(f[end], a.code).toBeCloseTo((f.home[end] / a.prices) * 100, 8);
  }
});
