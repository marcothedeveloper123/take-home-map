import { plain } from "../lib/format.ts";
import { DISAGREE_ABOVE, gap, takeHome } from "../lib/pay.ts";
import type { Area, Source } from "../lib/types.ts";
import { total } from "./slip.ts";

/** What stands at the top of a source's bar. */
export const nameOf = (s: Source) => s.label.join(" ");

/** How far apart a country's two sources are, by the rule that decides whether the map shows both. */
const apartBy = ([a, b]: Source[]) => (a && b ? gap(takeHome(a), takeHome(b)) : 0);

/** The sources that get a bar: both where they disagree. A second one that agrees is only a check. */
export const shownSources = (area: Pick<Area, "sources">) => (apartBy(area.sources) > DISAGREE_ABOVE ? area.sources : area.sources.slice(0, 1));

/** A whole percentage, or one decimal where rounding would make it look like the limit itself. */
function percent(share: number): string {
  if (share < 0.01) return "less than 1%";
  const whole = Math.round(share * 100);
  return `${whole === DISAGREE_ABOVE * 100 ? plain(Math.round(share * 1000) / 10) : whole}%`;
}

/** A source inside a sentence: "Eurostat’s 2022 survey" or "the statistics office". */
export function called(s: Source): string {
  const name = nameOf(s).split(",")[0]!;
  if (name === "Eurostat survey") return `Eurostat’s ${s.year} survey`;
  return /^(Insee|Eurostat)/.test(name) ? name : `the ${name.toLowerCase()}`;
}

/** Why two bars stand here, for the top of the page. */
export const apart = (area: Area) => (shownSources(area).length > 1 ? `Two official sources are ${percent(apartBy(area.sources))} apart, so we show both.` : undefined);

/** What the second source says about a figure it only checks. The share is always of the lower figure, as in the rule. */
export function check(area: Area): string | undefined {
  const [first, second] = area.sources;
  if (!first || !second || shownSources(area).length > 1) return undefined;
  const from = called(first);
  const gives = `Checked against ${called(second)}, which gives ${total(area, second)} a month after tax.`;
  const by = `${percent(apartBy(area.sources))} higher`;
  const limit = `our ${DISAGREE_ABOVE * 100}% limit`;
  return takeHome(second) > takeHome(first)
    ? `${gives} That is ${by}, and within ${limit}, so we use the figure from ${from}.`
    : `${gives} The figure from ${from} is ${by}, and that is within ${limit}, so we use it.`;
}
