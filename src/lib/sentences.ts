import { DISAGREE_ABOVE } from "./pay.ts";
import { names, ordinal } from "./format.ts";
import type { Move } from "./rank.ts";
import type { Area, Figure } from "./types.ts";

/** Why this country shows one figure, two, or an estimate. */
export function reason(area: Area, f: Figure): string {
  if (f.kind === "disagree") return "Two official sources disagree, so we show both.";
  if (f.kind === "estimate") return `An estimate, raised from a ${area.sources[0]?.year} figure.`;
  if (area.sources.length > 1) return `Two official sources are within ${DISAGREE_ABOVE * 100}% of each other.`;
  return "It comes from one official source.";
}

/** A country's name inside a sentence. */
export const within = (a: Pick<Area, "code" | "name">) => (["UK", "NL"].includes(a.code) ? `the ${a.name}` : a.name);

export function moved(area: Area, m: Move, subject = "Your version"): string {
  const name = within(area);
  if (m.from === m.to) return `${subject} keeps ${name} in ${ordinal(m.to)} place`;
  return `${subject} moves ${name} from ${ordinal(m.from)} to ${ordinal(m.to)}`;
}

export function passed(m: Move): string {
  if (m.from === m.to) return "";
  return `It ${m.to > m.from ? "drops below" : "rises above"} ${names(m.passed.map(within))}.`;
}
