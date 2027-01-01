import { amount, euro, plain, readAmount } from "../lib/format.ts";
import { changedValue, LIMITS } from "../lib/pay.ts";
import { validPayments } from "../lib/share.ts";
import type { Area, Basis, Change } from "../lib/types.ts";

/** What the reader has typed and picked, kept as they left it even when it can't be used. */
export interface Draft {
  amount: string;
  payments: string;
  period: "month" | "year";
  basis: Basis;
  year: number;
}

export type Reading =
  | { change: Change }
  | { empty: true }
  | { field: "amount" | "payments"; problem: string };

export const BASES: Record<Basis, string> = { gross: "before tax", partly: "after contributions", net: "after tax" };

export const basesFor = (area: Area) => (Object.keys(BASES) as Basis[]).filter((b) => area.readerKept[b] !== undefined);
export const yearsFor = (area: Area) => Object.keys(area.readerGrowth).map(Number).sort((a, b) => b - a);

/** Starts where the first source starts, so one typed number is enough. */
export function startDraft(area: Area, c?: Change): Draft {
  const first = area.sources[0];
  const usual = first && first.payments !== 1 ? first.payments : 12;
  if (c) return { amount: amount(c.amount), payments: plain(c.payments === 1 ? usual : c.payments), period: c.payments === 1 ? "year" : "month", basis: c.basis, year: c.year };
  return { amount: "", payments: plain(usual), period: "month", basis: basesFor(area)[0] ?? "net", year: yearsFor(area)[0] ?? 2025 };
}

export function readDraft(area: Area, d: Draft): Reading {
  if (!d.amount.trim()) return { empty: true };
  const typed = readAmount(d.amount);
  if (typed === undefined) return { field: "amount", problem: "Type the amount as a number, such as 958.80." };
  const payments = d.period === "year" ? 1 : readAmount(d.payments.replace(/[×x]/gi, ""));
  if (payments === undefined || !validPayments(payments) || (payments === 1 && d.period === "month"))
    return { field: "payments", problem: "Type how many payments a year, from 12 to 18." };
  const change: Change = { amount: typed, payments, basis: d.basis, year: d.year };
  if (changedValue(area, change) === undefined)
    return { field: "amount", problem: `This doesn’t come to between €${euro(LIMITS.min)} and €${euro(LIMITS.max)} a month. Check the amount.` };
  return { change };
}

export const sameChange = (a?: Change, b?: Change) => JSON.stringify(a && [a.amount, a.payments, a.basis, a.year]) === JSON.stringify(b && [b.amount, b.payments, b.basis, b.year]);
