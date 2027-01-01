import { BASES } from "../country/draft.ts";
import { SIGN } from "../country/slip.ts";
import { amount, plain } from "../lib/format.ts";
import type { Area, Change } from "../lib/types.ts";

/** A reader's own figure as they gave it: "€958.80 a month before tax, paid 14 times a year, for 2025". */
export function figureWords(area: Area, c: Change): string {
  const currency = area.sources[0]?.currency ?? "EUR";
  const money = `${SIGN[currency] ?? `${currency} `}${amount(c.amount)}`;
  const period = c.payments === 1 ? `a year ${BASES[c.basis]}` : `a month ${BASES[c.basis]}, paid ${plain(c.payments)} times a year`;
  return `${money} ${period}, for ${c.year}`;
}
