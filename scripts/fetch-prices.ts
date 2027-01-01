// Downloads Eurostat's price levels for 2025 and writes data/price-levels.json.
// Run with: npm run data:prices
import { writeFileSync } from "node:fs";

const YEAR = "2025";
/** What households buy, and how dear it is when the average of the 27 EU countries is 100. */
const QUERY = "ppp_cat18=E011&indic_ppp=PLI_EU27_2020";
const API = `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/prc_ppp_ind_1?${QUERY}&time=${YEAR}`;

interface JsonStat {
  updated: string;
  value: Record<string, number>;
  dimension: { geo: { category: { index: Record<string, number> } } };
}

const res = await fetch(API);
if (!res.ok) throw new Error(`Eurostat answered ${res.status}`);
const d = (await res.json()) as JsonStat;
const levels = Object.fromEntries(
  Object.entries(d.dimension.geo.category.index)
    .filter(([geo, i]) => geo.length === 2 && d.value[i])
    .map(([geo, i]) => [geo, d.value[i]!])
    .sort(([a], [b]) => String(a).localeCompare(String(b))),
);
const body = { source: `${API} (price level index, household final consumption expenditure, EU-27 = 100)`, updated: d.updated, year: Number(YEAR), levels };
writeFileSync(new URL("../data/price-levels.json", import.meta.url), JSON.stringify(body, null, 1) + "\n");
console.log(`Wrote the price levels of ${Object.keys(levels).length} countries.`);
