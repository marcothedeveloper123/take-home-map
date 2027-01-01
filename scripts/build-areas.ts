// Joins the files in data/ into public/areas.json, the one file the site loads.
// Run with: npm run data
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Area } from "../src/lib/types.ts";
import { assemble, type Growth, type Prices, type Words } from "./areas/assemble.ts";
import { readTable } from "./areas/table.ts";
import { validate } from "./areas/validate.ts";

const at = (path: string) => new URL(`../${path}`, import.meta.url);
const read = (path: string) => readFileSync(at(path), "utf8");

export function buildAreas(): Area[] {
  const growth = JSON.parse(read("data/pay-growth.json")) as Growth;
  const { levels } = JSON.parse(read("data/price-levels.json")) as { levels: Prices };
  const areas = readTable(read("data/medians.csv")).map((row) => {
    const file = `data/countries/${row.code}.json`;
    return assemble(row, existsSync(at(file)) ? (JSON.parse(read(file)) as Words) : undefined, growth, levels);
  });
  return validate(areas);
}

export const areasFile = (areas: Area[]) => JSON.stringify({ year: 2025, areas }, null, 1) + "\n";

if (process.argv[1]?.endsWith("build-areas.ts")) {
  try {
    const areas = buildAreas();
    writeFileSync(at("public/areas.json"), areasFile(areas));
    console.log(`Wrote ${areas.length} areas to public/areas.json.`);
  } catch (e) {
    console.error(`public/areas.json was not written. ${(e as Error).message}`);
    process.exitCode = 1;
  }
}
