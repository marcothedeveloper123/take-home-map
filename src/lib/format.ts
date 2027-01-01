import { homeOf } from "./pay.ts";
import type { Area, Figure } from "./types.ts";

const whole = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const short = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 5 });
const percent = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });

export const ten = (n: number) => whole.format(Math.round(n / 10) * 10);
export const euro = (n: number) => whole.format(n);
/** An amount as its source prints it: cents only when there are any. */
export const amount = (n: number) => (Number.isInteger(n) ? whole.format(n) : cents.format(n));
export const plain = (n: number) => short.format(n);

function oneNumber(f: Figure): string {
  if (f.kind === "changed") return `€${euro(f.value)}`;
  return `${f.kind === "estimate" ? "~" : ""}€${ten(f.value)}`;
}

/** The number in the ranked list and on the map. Two figures are both given, never the value halfway. */
export function listNumber(f: Figure): string {
  return f.kind === "disagree" ? `€${ten(f.low)}–${ten(f.high)}` : oneNumber(f);
}

/** "€1,140 to €1,330", "about €2,090" or "€878". */
export function spoken(f: Figure): string {
  if (f.kind === "changed") return `€${euro(f.value)}`;
  if (f.kind === "disagree") return `€${ten(f.low)} to €${ten(f.high)}`;
  return (f.kind === "estimate" ? "about " : "") + `€${ten(f.value)}`;
}

/** A monthly median its source publishes in euros after tax keeps its exact value. */
export const isExact = (s: Area["sources"][number]) => s.basis === "net" && s.currency === "EUR" && s.payments === 12;

/** A country's pay after tax, for its own page, where exact published values are kept. */
export function spokenOnPage(area: Area, figure: Figure): string {
  const f = homeOf(figure);
  const first = area.sources[0];
  if (!first || !isExact(first) || f.kind === "changed") return spoken(f);
  const exact = `€${euro(first.amount)}`;
  if (f.kind !== "disagree") return exact;
  return first.amount === f.low ? `${exact} to €${ten(f.high)}` : `€${ten(f.low)} to ${exact}`;
}

export function rise(growth: number): string {
  return growth === 1 ? "none" : `${growth > 1 ? "+" : "−"} ${percent.format(Math.abs(growth - 1) * 100)}%`;
}

export const taken = (kept: number) => `− ${percent.format((1 - kept) * 100)}%`;

export function ordinal(n: number): string {
  const teen = n % 100 > 10 && n % 100 < 14;
  return n + (teen ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th"));
}

export function names(list: string[]): string {
  if (list.length > 3) return `${list.slice(0, 2).join(", ")} and ${list.length - 2} more countries`;
  return list.length < 2 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
}

/** Reads "958.80", "958,80", "1.186,55", "1 186.55" and "€565,238" alike. */
export function readAmount(input: string): number | undefined {
  const t = input.replace(/[\s€£’']|[A-Za-z]{2,3}$/g, "");
  if (!/^\d[\d.,]*$/.test(t)) return undefined;
  const last = Math.max(t.lastIndexOf("."), t.lastIndexOf(","));
  const mark = t[last];
  const once = last >= 0 && t.indexOf(mark!) === last;
  const other = mark === "." ? "," : ".";
  const isDecimal = once && (t.includes(other) || t.length - last - 1 !== 3);
  const clean = isDecimal ? `${t.slice(0, last).replace(/[.,]/g, "")}.${t.slice(last + 1)}` : t.replace(/[.,]/g, "");
  const n = Number(clean);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}
