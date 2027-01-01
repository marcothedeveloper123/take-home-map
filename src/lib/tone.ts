import type { CSSProperties } from "react";
import { contrast, lightness, shade } from "./oklab.ts";

/** Contrast that figures have in a payslip's bars, and on the map wherever a country's colour allows it. */
export const FIGURE = 7;
/** Contrast that figures on the map always have. No text can have much more on a middle brown. */
export const LEAST = 4.5;
/** Contrast that sentences, links and labels must have on a country's page and panel. */
export const WORDS = 10;
const known = new Map<string, string>();

function once(key: string, work: () => string): string {
  const found = known.get(key) ?? work();
  known.set(key, found);
  return found;
}

/** The lightest deep shade of a colour that stands out this much on `under`. It keeps the hue, because pure black looks harsh. */
function deep(colour: string, under: string, enough: number): string {
  for (let l = 0.42; l > 0.06; l -= 0.01) {
    const dark = shade(colour, l, Math.min(0.8, l * 2));
    if (contrast(under, dark) >= enough) return dark;
  }
  return shade(colour, 0.06, 0.1);
}

/**
 * The colour of a figure on a country: warm white on a dark one, and a deep shade of the country's colour on the others.
 * On a middle brown it is whichever of the two reads better, and plain black or white where even that is not enough.
 */
export const textOn = (fill: string) => once(fill, () => {
  const light = shade(fill, 0.985, 0.1);
  if (contrast(fill, light) >= FIGURE) return light;
  const dark = deep(fill, fill, FIGURE + 0.2);
  const best = contrast(fill, light) > contrast(fill, dark) ? light : dark;
  if (contrast(fill, best) >= LEAST) return best;
  return contrast(fill, "#ffffff") > contrast(fill, "#000000") ? "#ffffff" : "#000000";
});

/** A country's colour for its bars: the same, or the nearest lighter or darker shade on which a figure reads well. */
export const barOf = (fill: string) => once(`bar ${fill}`, () => {
  const l = lightness(fill);
  for (let by = 0; by < 0.5; by += 0.005)
    for (const to of [l + by, l - by]) {
      const bar = by ? shade(fill, to, 1) : fill;
      if (contrast(bar, textOn(bar)) >= FIGURE + 0.2) return bar;
    }
  return fill;
});

/** The pale paper behind a country's words. */
export const paperOf = (fill: string) => once(`paper ${fill}`, () => shade(fill, 0.955, lightness(fill) > 0.6 ? 0.42 : 0.13));
/** The ink of a country's words on that paper. */
export const inkOf = (fill: string) => once(`ink ${fill}`, () => deep(fill, paperOf(fill), WORDS + 1.5));

/** The colours of a page or panel about one country: pale paper and dark ink, with the country's own colour, or close to it, for its bars. */
export const standOn = (fill: string) =>
  ({ "--fill": barOf(fill), "--word": textOn(barOf(fill)), "--tone": paperOf(fill), "--on": inkOf(fill), background: paperOf(fill), color: inkOf(fill) }) as CSSProperties;
