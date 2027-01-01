import type { Amount, Area, Change, Changes, Figure, Source } from "./types.ts";

/** Two official sources further apart than this are both shown. Set on 1 January 2027. */
export const DISAGREE_ABOVE = 0.1;

/** Euros a month after tax, unrounded. */
export function takeHome(s: Pick<Source, "amount" | "payments" | "growth" | "rate" | "kept">): number {
  return (((s.amount * s.payments * s.growth) / s.rate) * s.kept) / 12;
}

/** What an amount buys, as euros at the average prices of the EU. Unrounded. */
export const atEuPrices = (pay: number, area: Pick<Area, "prices">) => (pay / area.prices) * 100;

/** The distance between two figures as a share of the lower one. */
export function gap(a: number, b: number): number {
  return Math.abs(a - b) / Math.min(a, b);
}

function figureFrom(area: Area, kind: Figure["kind"], low: number, high = low): Figure {
  const home: Amount = { low, high, value: (low + high) / 2 };
  return { kind, low: atEuPrices(low, area), high: atEuPrices(high, area), value: atEuPrices(home.value, area), home };
}

/** The same figure as pay after tax, before the step for prices. */
export const homeOf = (f: Figure): Figure => ({ ...f, ...f.home });

export function published(area: Area): Figure {
  const [a = 0, b] = area.sources.map(takeHome);
  if (area.estimate) return figureFrom(area, "estimate", a);
  if (b === undefined || gap(a, b) <= DISAGREE_ABOVE) return figureFrom(area, "clear", a);
  return figureFrom(area, "disagree", Math.min(a, b), Math.max(a, b));
}

/** Fills in what the reader doesn't choose, or says which part doesn't fit this area. */
export function changeWorking(area: Area, c: Change): Source | undefined {
  const first = area.sources[0];
  const kept = area.readerKept[c.basis];
  const growth = area.readerGrowth[c.year];
  if (!first || kept === undefined || growth === undefined) return undefined;
  return { ...first, amount: c.amount, payments: c.payments, basis: c.basis, year: c.year, growth, kept };
}

/** Beyond these, a figure is a slip of the keyboard. */
export const LIMITS = { min: 1, max: 100_000 };

/** The reader's take-home pay, or undefined when the figure can't be used. */
export function changedValue(area: Area, c: Change): number | undefined {
  const w = changeWorking(area, c);
  const v = w && takeHome(w);
  return v !== undefined && v >= LIMITS.min && v <= LIMITS.max ? v : undefined;
}

export function figure(area: Area, changes: Changes): Figure {
  const c = changes[area.code];
  const v = c && changedValue(area, c);
  return v === undefined ? published(area) : figureFrom(area, "changed", v);
}
