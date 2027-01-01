// Downloads Eurostat's average full-time salary per year and writes data/pay-growth.json.
// Run with: npm run data:growth
import { writeFileSync } from "node:fs";

const API = "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_fte";

interface JsonStat {
  updated: string;
  value: Record<string, number>;
  dimension: Record<"geo" | "time", { category: { index: Record<string, number> } }>;
}

async function series(unit: "EUR" | "NAC") {
  const res = await fetch(`${API}?unit=${unit}&sinceTimePeriod=2022`);
  if (!res.ok) throw new Error(`Eurostat answered ${res.status} for ${unit}`);
  const d = (await res.json()) as JsonStat;
  const years = Object.entries(d.dimension.time.category.index);
  const out: Record<string, Record<string, number>> = {};
  for (const [geo, g] of Object.entries(d.dimension.geo.category.index)) {
    const pay = Object.fromEntries(years.map(([y, i]) => [y, d.value[g * years.length + i]]));
    const now = pay["2025"];
    if (!now || geo.length !== 2) continue;
    out[geo] = {};
    for (const [y, v] of Object.entries(pay)) {
      if (v && y < "2025") out[geo][y] = Math.round((now / v) * 1e4) / 1e4;
    }
  }
  return { updated: d.updated, out };
}

const [eur, nac] = await Promise.all([series("EUR"), series("NAC")]);
const file = new URL("../data/pay-growth.json", import.meta.url);
const body = { source: `${API} (average full-time adjusted salary per employee)`, updated: eur.updated, euros: eur.out, national: nac.out };
writeFileSync(file, JSON.stringify(body, null, 1) + "\n");
console.log(`Wrote growth for ${Object.keys(eur.out).length} countries.`);
