import { describe, expect, it } from "vitest";
import { changeWorking, takeHome } from "../lib/pay.ts";
import type { Source } from "../lib/types.ts";
import { areaIn, fixedAreas, liveAreas } from "../testing/figures.ts";
import { monthOf, sentence, total } from "./slip.ts";

const area = areaIn(fixedAreas);
const words = (s: Source) => sentence(s).map((p) => p.text).join("");

/** Follows the sentence with a calculator, knowing nothing but its words. */
function follow(text: string): number {
  const after = (start: RegExp) => Number((new RegExp(`${start.source}(?:€|[A-Z]{3} )?([\\d.,]*\\d)`).exec(text)?.[1] ?? "").replace(/,/g, ""));
  const has = (part: string) => text.includes(part);
  let sum = after(/(?:Take|publishes) /);
  if (has(" times a year")) sum *= after(/paid /);
  if (has("share it over 12 months")) sum /= 12;
  if (has(" for pay rises")) sum *= 1 + after(/Add /) / 100;
  if (has(" into euros")) sum /= after(/Divide by /);
  if (has("Take off ")) sum *= 1 - after(/Take off /) / 100;
  return sum;
}

describe("the payslip", () => {
  it.each(liveAreas.map((a) => a.code))("%s can be worked out from the words on the page", (code) => {
    for (const s of areaIn(liveAreas)(code).sources) {
      // The page shows pay rises and tax to a tenth of a percent, so allow for that and no more.
      expect(Math.abs(follow(words(s)) / takeHome(s) - 1), words(s)).toBeLessThan(0.0015);
      expect(Math.abs(Number(total(areaIn(liveAreas)(code), s).replace(/[^\d.]/g, "")) - takeHome(s))).toBeLessThanOrEqual(5);
    }
  });
  it("says every step that a figure went through, and no other", () => {
    expect(area("PT").sources.map(words)).toEqual([
      "Take €1,186.55 a month, paid 14 times a year, and share it over 12 months. Add 4.9% for pay rises since 2024. Take off 21.5% for tax and contributions.",
      "Take €16,749 a year and share it over 12 months. Add 24% for pay rises since 2022. Take off 23.2% for tax and contributions.",
    ]);
    expect(words(area("LV").sources[0]!)).toBe("The source publishes €1,117 a month, with tax and contributions already taken off.");
    expect(words(area("RS").sources[0]!)).toMatch(/Divide by 117.2026 to turn RSD into euros. Tax and contributions are already taken off.$/);
    expect(words(area("FR").sources[0]!)).toBe("Take €2,238 a month. Contributions are already taken off. Take off 4.7% for income tax.");
  });
  it("marks an estimate, and keeps an exact figure", () => {
    expect(area("IT").sources.map((s) => total(area("IT"), s))).toEqual(["~€2,090"]);
    expect(area("LV").sources.map((s) => total(area("LV"), s))).toEqual(["€1,117", "€1,100"]);
  });
  it("turns 13 countries' money into euros", () => {
    expect(fixedAreas.filter((a) => a.sources.some((s) => sentence(s).some((p) => p.key === "rate")))).toHaveLength(13);
  });
  it("puts a reader's own figure through the same steps", () => {
    const own = changeWorking(area("PT"), { amount: 958.8, payments: 14, basis: "gross", year: 2025 })!;
    expect(words(own)).toBe("Take €958.80 a month, paid 14 times a year, and share it over 12 months. Take off 21.5% for tax and contributions.");
    expect(monthOf(own).before).toBeCloseTo((958.8 * 14) / 12);
  });
});
