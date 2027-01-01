// Writes docs/credits.md from data/credits.json, which the page at /credits reads as well.
// Runs as the last part of: npm run data
import { readFileSync, writeFileSync } from "node:fs";
import { creditOf, type Credits, type Office } from "../src/about/credits.ts";
import type { Area } from "../src/lib/types.ts";

const at = (p: string) => new URL(`../${p}`, import.meta.url);
const json = (p: string) => JSON.parse(readFileSync(at(p), "utf8"));

/** Files of the site and of this project, as links that work inside the repository. */
const local = (text: string) =>
  text.replaceAll("](/licences/", "](../public/licences/").replaceAll(/\]\(https:\/\/github\.com\/[\w-]+\/take-home-map\/blob\/main\//g, "](../");

export function creditsDoc(credits: Credits, areas: Area[]): string {
  const named = (o: Office) => {
    const country = areas.find((a) => a.code === o.area)?.name;
    return country && !o.name.includes(country) ? `${o.name}, ${country}` : o.name;
  };
  const row = (o: Office) =>
    `| [${named(o)}](${o.terms}) | ${creditOf(o)} | ${o.licence ? `${o.licence}. ` : ""}${o.says} |`;
  return `# Credits

This page is written by \`npm run data\`, and so is the site's own page of credits. Change \`data/credits.json\`, not this page.

${credits.opening} ${credits.notResponsible} [The sources](sources.md) link each figure to its page.

We took the data and read the terms on ${credits.takenOn}, on each publisher's own pages. The terms are summarised here and are not legal advice.

## Terms read at the source

| Publisher | Our credit | Its terms |
|---|---|---|
${credits.offices.map(row).join("\n")}

## Terms not confirmed

${credits.unconfirmed.map((o) => `- **${named(o)}.** ${o.says}${o.more ? ` ${o.more}` : ""}`).join("\n")}

${credits.made.map((m) => `## ${m.title}\n\n${local(m.says)}\n`).join("\n")}`;
}

/** Says which office whose figure is used has no credit, and which credit no figure needs. */
export function uncredited(credits: Credits, areas: Area[]): string[] {
  const credited = new Set([...credits.offices, ...credits.unconfirmed].map((o) => o.area));
  const own = areas.filter((a) => a.sources.some((s) => !s.title.startsWith("Eurostat"))).map((a) => a.code);
  return [
    ...own.filter((code) => !credited.has(code)).map((code) => `${code}: data/credits.json has no credit for its source.`),
    ...[...credited].filter((code) => code && !own.includes(code)).map((code) => `${code}: credited, but no figure comes from there.`),
  ];
}

if (process.argv[1]?.endsWith("build-credits.ts")) {
  const [credits, areas] = [json("data/credits.json") as Credits, (json("public/areas.json") as { areas: Area[] }).areas];
  const problems = uncredited(credits, areas);
  if (problems.length) throw new Error(problems.join("\n"));
  writeFileSync(at("docs/credits.md"), creditsDoc(credits, areas));
  console.log("Wrote docs/credits.md.");
}
