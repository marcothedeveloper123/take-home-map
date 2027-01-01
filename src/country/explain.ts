import { amount, isExact, plain, rise } from "../lib/format.ts";
import { atEuPrices, takeHome } from "../lib/pay.ts";
import type { Area, Basis, Source } from "../lib/types.ts";
import { within } from "../lib/sentences.ts";
import { divisor } from "./prices.ts";
import { SIGN, type StepKey } from "./slip.ts";

const TAKEN: Record<Basis, string> = { gross: "before tax and contributions", partly: "after contributions but before income tax", net: "after tax and contributions" };
const percent = (share: number) => `${plain(Math.round(share * 1000) / 10)}%`;

/** One step of one source's working, in a sentence or two. */
export function explain(key: StepKey, s: Source, area: Area): string {
  const period = s.payments === 1 ? "year" : "month";
  switch (key) {
    case "amount":
      return `The median this source published, ${TAKEN[s.basis]}, for a ${period}${s.amountNote ? ` (${s.amountNote})` : ""}. Half of the people it counts earn more, and half earn less.`;
    case "payments":
      return `The monthly figure is paid ${plain(s.payments)} times a year${s.payments > 12 ? ", because of 13th or 14th salaries" : ""}.`;
    case "rise":
      return `The figure is for ${s.year}. We change it by pay growth up to 2025, which is ${rise(s.growth).replace(" ", "")}.`;
    case "rate":
      return `One euro was ${plain(s.rate)} ${s.currency} on average in 2025.`;
    case "tax":
      return `${percent(1 - s.kept)} goes to ${s.basis === "partly" ? "income tax" : "tax and contributions"}, for a single person without children at this level of pay.`;
    case "total":
      return isExact(s) ? "This is the published figure itself." : `${working(s)} = ${cents(takeHome(s))}.${area.estimate ? " It is an estimate, because the figure is an older one." : ""}`;
    case "prices":
      return `Eurostat puts the price level in ${within(area)} at ${plain(area.prices)} for 2025, where the EU average is 100. It covers what households buy, with housing as a national average. Prices can differ a lot inside a country.`;
    case "buys":
      return `${cents(takeHome(s))} ÷ ${divisor(area)} = ${cents(atEuPrices(takeHome(s), area))}.`;
  }
}

const cents = (n: number) => `€${amount(Math.round(n * 100) / 100)}`;

/** The whole sum, so that anyone can do it again. */
function working(s: Source): string {
  const sign = SIGN[s.currency];
  return [
    sign ? sign + amount(s.amount) : `${s.currency} ${amount(s.amount)}`,
    s.payments !== 1 && `× ${plain(s.payments)}`,
    s.growth !== 1 && `× ${plain(s.growth)}`,
    s.rate !== 1 && `÷ ${plain(s.rate)}`,
    s.kept !== 1 && `× ${plain(s.kept)}`,
    "÷ 12",
  ].filter(Boolean).join(" ");
}

