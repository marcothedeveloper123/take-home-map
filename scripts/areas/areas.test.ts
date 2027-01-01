import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Area, AreaFile } from "../../src/lib/types.ts";
import { areasFile, buildAreas } from "../build-areas.ts";
import { assemble } from "./assemble.ts";
import { parseCsv } from "./csv.ts";
import { basisOf, isEstimate, numberOf, readTable, type Row } from "./table.ts";
import { validate } from "./validate.ts";

const { areas } = JSON.parse(readFileSync("public/areas.json", "utf8")) as AreaFile;
const pt = areas.find((a) => a.code === "PT")!;
const region: Area = { ...structuredClone(pt), code: "PT17", name: "Testville", level: "region", parent: "PT" };
const spoil = (edit: (a: Area) => void) => {
  const copy = structuredClone(pt);
  edit(copy);
  return () => validate([copy]);
};

describe("the areas file", () => {
  it("holds 35 countries that can each be followed to a source", () => {
    expect(validate(areas)).toHaveLength(35);
  });
  it("accepts a region under a country, and refuses one without", () => {
    expect(validate([...areas, region])).toHaveLength(36);
    expect(() => validate([region])).toThrow("Testville: a region needs a parent country");
  });
  it("says which area lacks a source, a link or a working value", () => {
    expect(spoil((a) => (a.sources = []))).toThrow("Portugal: no source.");
    expect(spoil((a) => (a.sources[0]!.url = ""))).toThrow("Portugal, source 1: the source has no link");
    expect(spoil((a) => (a.sources[1]!.kept = Number.NaN))).toThrow('Portugal, source 2: the working value "share kept" is missing.');
  });
});

it("is what the files in data/ give (run npm run data)", () => {
  expect(areasFile(buildAreas()) === readFileSync("public/areas.json", "utf8")).toBe(true);
});

describe("the table of medians", () => {
  const table = readFileSync("data/medians.csv", "utf8");
  it("reads quoted cells with commas and quotes, from any spreadsheet program", () => {
    expect(parseCsv('\uFEFFa,b\r\n"1,5","say ""hi"""\r\n,2\r\n')).toEqual([["a", "b"], ["1,5", 'say "hi"'], ["", "2"]]);
  });
  it("names the problem when a line can't be read", () => {
    const row = { code: "XX", name: "Atlantis", basis: "gross" } as Row;
    expect(() => assemble(row, undefined, { euros: {}, national: {} }, {})).toThrow("Atlantis has no wording in data/countries/XX.json.");
    expect(() => basisOf(row)).toThrow('Atlantis: "gross" is not one of before tax, after contributions, after tax.');
    expect(() => isEstimate({ ...row, estimate: "no" })).toThrow('Atlantis: "Estimate" is yes or empty, not "no".');
    expect(() => readTable("Code,Country\n")).toThrow('no column called "In the EU"');
    const [titles, first] = table.split("\n");
    expect(() => readTable(`${titles}\n${first},a stray cell`)).toThrow("has 18 cells instead of 17");
    expect(() => numberOf({ ...row, amount: "1,186.55" }, "amount")).toThrow('Atlantis: "Median" is "1,186.55". Write a plain number');
  });
});

it("has a price level from Eurostat for each country, and knows the 27 members of the EU", () => {
  const { levels } = JSON.parse(readFileSync("data/price-levels.json", "utf8")) as { levels: Record<string, number> };
  for (const a of areas) expect(a.prices, a.code).toBe(levels[a.code]);
  expect(areas.filter((a) => a.eu).map((a) => a.code).sort().join(" ")).toBe("AT BE BG CY CZ DE DK EE EL ES FI FR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK");
  expect(spoil((a) => (a.prices = 0))).toThrow("Portugal: the price level 0 can't be right");
});

it("keeps every source file under 200 lines", () => {
  const files = ["src", "scripts"].flatMap((d) => readdirSync(d, { recursive: true, encoding: "utf8" }).map((f) => `${d}/${f}`));
  const long = files.filter((f) => /\.(tsx?|css)$/.test(f) && statSync(f).isFile() && readFileSync(f, "utf8").split("\n").length > 200);
  expect(long).toEqual([]);
});
