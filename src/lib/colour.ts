import type { Figure } from "./types.ts";
import { apart, mix } from "./oklab.ts";

/** The blue of a reader's own change. Nothing published is ever blue. */
export const PEN = "#1846a8";
/** The dark blue of ordinary words, also in style.css. */
export const INK = "#17313f";
/** A country without a figure, and what the others fade towards while one is picked. */
const [UNKNOWN, FAR] = ["#f3f0e2", "#e6ebe4"];

/** What pay buys is coloured like height on a map: green for low, through sand, to clay. It stays light enough for dark figures to read on it. */
const COLOURS = ["#4fa876", "#a5cf80", "#f5eaa4", "#f2bf6c", "#e29560", "#c4663f"];
/** How far along the scale each colour lies. Equal steps along it look equally large, so no stretch changes faster than another. */
const ALONG = COLOURS.reduce<number[]>((all, c, i) => [...all, i ? all[i - 1]! + apart(COLOURS[i - 1]!, c) : 0], []);
export const LOWEST = 740;
export const HIGHEST = 3600;

/** Where a pay level sits on the scale, from 0 to 1. Each doubling takes the same distance. */
export function scale(pay: number): number {
  const t = Math.log(pay / LOWEST) / Math.log(HIGHEST / LOWEST);
  return Math.max(0, Math.min(1, t));
}

export function payColour(pay: number): string {
  const x = scale(pay) * ALONG.at(-1)!;
  const i = Math.max(1, ALONG.findIndex((at) => at >= x));
  const [from, to] = [ALONG[i - 1]!, ALONG[i]!];
  return mix(COLOURS[i - 1]!, COLOURS[i]!, (x - from) / (to - from));
}

/** A country's colour. The others fade while one is picked, but a reader's own change never does. */
export function fillOf(f?: Figure, faded = false): string {
  if (f?.kind === "changed") return PEN;
  const full = f ? payColour(f.value) : UNKNOWN;
  return faded ? mix(full, FAR, 0.58) : full;
}
