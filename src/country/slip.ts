import { amount, euro, isExact, plain, ten } from "../lib/format.ts";
import { takeHome } from "../lib/pay.ts";
import type { Area, Source } from "../lib/types.ts";

/** The figures a reader can tap: each step from a published median, and the result. */
export type StepKey = "amount" | "payments" | "rise" | "rate" | "tax" | "total" | "prices" | "buys";

/** A piece of the sentence. One with a key is a figure that explains itself when tapped. */
export interface Part {
  text: string;
  key?: StepKey;
}

export const SIGN: Record<string, string> = { EUR: "€" };
const money = (s: Source) => (SIGN[s.currency] ?? `${s.currency} `) + amount(s.amount);
const percent = (share: number) => `${plain(Math.round(share * 1000) / 10)}%`;

/** What tax takes from a source's figure, or nothing where the source had already taken it off. */
export const taxOf = (s: Source) => (s.kept < 1 ? { share: percent(1 - s.kept), name: s.basis === "partly" ? "income tax" : "tax and contributions" } : undefined);

/**
 * What a source had taken off before it published, in words. Its bar then shows take-home pay alone, because a
 * part for tax would look far smaller than in other countries.
 */
export const alreadyOff = (s: Source) => ({ gross: undefined, partly: "Contributions already taken off", net: "Already after tax" })[s.basis];

/** How tall a source's bar is, in euros a month: pay before all deductions where the source gives it, and otherwise take-home pay. */
export const tallOf = (s: Source) => (alreadyOff(s) ? monthOf(s).home : monthOf(s).before);

/** A month of 2025 in euros, before and after tax. */
export function monthOf(s: Source) {
  const home = takeHome(s);
  return { home, before: home / s.kept };
}

/** Every step from the published median to a month's take-home pay, in words that anyone can work out again. */
export function sentence(s: Source): Part[] {
  const say = (text: string): Part => ({ text });
  const step = (key: StepKey, text: string): Part => ({ key, text });
  const note = s.amountNote ? ` ${s.amountNote}` : "";
  if (isExact(s)) return [say("The source publishes "), step("amount", money(s)), say(` a month${note}, with tax and contributions already taken off.`)];

  const parts = [say("Take "), step("amount", money(s))];
  if (s.payments === 1) parts.push(say(` a year${note} and share it over 12 months.`));
  else if (s.payments === 12) parts.push(say(` a month${note}.`));
  else parts.push(say(` a month${note}, paid `), step("payments", `${plain(s.payments)} times`), say(" a year, and share it over 12 months."));
  if (s.growth > 1) parts.push(say(" Add "), step("rise", percent(s.growth - 1)), say(` for pay rises since ${s.year}.`));
  if (s.currency !== "EUR") parts.push(say(" Divide by "), step("rate", plain(s.rate)), say(` to turn ${s.currency} into euros.`));
  const tax = taxOf(s);
  if (s.basis === "partly") parts.push(say(" Contributions are already taken off."));
  if (tax) parts.push(say(" Take off "), step("tax", tax.share), say(` for ${tax.name}.`));
  else parts.push(say(" Tax and contributions are already taken off."));
  return parts;
}

/** What is left at the end, as the page prints it. */
export function total(area: Area, s: Source): string {
  return `${area.estimate && s === area.sources[0] ? "~" : ""}€${isExact(s) ? euro(s.amount) : ten(takeHome(s))}`;
}
