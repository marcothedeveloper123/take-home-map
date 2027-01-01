// Writes docs/sources.md from public/areas.json, so that the two never differ.
// Runs as the second part of: npm run data
import { readFileSync, writeFileSync } from "node:fs";
import type { Area, AreaFile, Source } from "../src/lib/types.ts";

const at = (p: string) => new URL(`../${p}`, import.meta.url);
const link = (title: string, url: string) => `[${title}](${url.replaceAll("(", "%28").replaceAll(")", "%29")})`;

const entry = (s: Source) =>
  `- ${link(s.title, s.url)}. Year: ${s.yearLabel}. ${s.coverage}${s.dataUrl ? ` ${link("Exact figure as raw data", s.dataUrl)}.` : ""}`;

const section = (a: Area) =>
  [`## ${a.name}`, "", ...(a.estimate ? ["This figure is an estimate.", ""] : []), ...a.sources.map(entry), ...a.also.map((l) => `- See also: ${link(l.title, l.url)}.`), ""].join("\n");

export function sourcesPage({ areas }: AreaFile): string {
  return `# Sources

This page is written by \`npm run data\`. Change the files in \`data/\`, not this page.

The first source in each list gives the figure on the map. When a second source is more than 10% away, the site shows both. Exchange rates are [Eurostat's averages for 2025](https://ec.europa.eu/eurostat/databrowser/view/ert_bil_eur_a/default/table?lang=en), pay growth is mostly [Eurostat's average full-time salary](https://ec.europa.eu/eurostat/databrowser/view/nama_10_fte/default/table?lang=en), and the price levels are [Eurostat's for what households bought in 2025](https://ec.europa.eu/eurostat/databrowser/view/prc_ppp_ind_1/default/table?lang=en).

${[...areas].sort((a, b) => a.name.localeCompare(b.name, "en")).map(section).join("\n")}`;
}

if (process.argv[1]?.endsWith("build-sources.ts")) {
  writeFileSync(at("docs/sources.md"), sourcesPage(JSON.parse(readFileSync(at("public/areas.json"), "utf8")) as AreaFile));
  console.log("Wrote docs/sources.md.");
}
