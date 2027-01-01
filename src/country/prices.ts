import { euro, listNumber, plain, spokenOnPage, ten } from "../lib/format.ts";
import { atEuPrices, published, takeHome } from "../lib/pay.ts";
import { within } from "../lib/sentences.ts";
import type { Area, Source } from "../lib/types.ts";
import { type Part, total } from "./slip.ts";

/** Price levels this near the EU average, in percent, count as the same. */
const CLOSE = 2;

/** "Prices in Czechia are 10% below the EU average". */
export function priceLevel(area: Area): string {
  const apart = Math.round(Math.abs(area.prices - 100));
  const side = apart <= CLOSE ? "close to" : `${apart}% ${area.prices > 100 ? "above" : "below"}`;
  return `Prices in ${within(area)} are ${side} the EU average`;
}

/** The number that pay after tax is divided by. */
export const divisor = (area: Area) => plain(area.prices / 100);

/** What one source's figure buys, as the page prints it. A reader's own is shown to the euro. */
export function buys(area: Area, s: Source, own = false): string {
  const value = atEuPrices(takeHome(s), area);
  return own ? `€${euro(value)}` : `${area.estimate && s === area.sources[0] ? "~" : ""}€${ten(value)}`;
}

/** Pay after tax, as the page prints it. */
export const homePay = (area: Area, s: Source, own = false) => (own ? `€${euro(takeHome(s))}` : total(area, s));

/** The pay after tax of the figure on the map, with "~" for an estimate. */
export const mapPay = (area: Area) => spokenOnPage(area, published(area)).replace("about ", "~");

/** The figure on the map, as one line or as the two ends of a range. */
export function mapFigure(area: Area): string[] {
  const f = published(area);
  return f.kind === "disagree" ? [`€${ten(f.low)}`, `to €${ten(f.high)}`] : [listNumber(f)];
}

/** How the two numbers of a country's page belong together. */
export function joined(area: Area): string {
  const dear = Math.round(area.prices - 100) > CLOSE;
  const say = (text: string) => text.replace("~", "about ");
  return `${priceLevel(area)}, so ${say(mapPay(area))} buys ${dear ? "only " : ""}what ${say(mapFigure(area).join(" "))} buys in an average EU country.`;
}

/** The last step of the sum, from pay after tax to what it buys. */
export const priceSentence = (area: Area, s: Source, own = false): Part[] => [
  { text: "That gives " },
  { text: homePay(area, s, own), key: "total" },
  { text: ` a month after tax. ${priceLevel(area)}, so divide by ` },
  { text: divisor(area), key: "prices" },
  { text: ". It buys what " },
  { text: buys(area, s, own), key: "buys" },
  { text: " buys at EU-average prices." },
];
