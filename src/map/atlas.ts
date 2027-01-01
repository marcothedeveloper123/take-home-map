import outlines from "./outlines.json";
import { bounds, type Box, largest, type Point, type Ring, rings } from "./geometry.ts";

export interface Outline {
  code: string;
  name: string;
  d: string;
  middle: Point;
  all: Ring[];
  main: Ring;
  box: Box;
}

/** The outlines are part of the page, so the map can be drawn before any figure has loaded. */
export const ATLAS: Outline[] = outlines.areas.map((a) => {
  const all = rings(a.d);
  const main = largest(all);
  return { ...a, middle: a.middle as Point, all, main, box: bounds(main) };
});

export const AROUND = outlines.around;
export const COAST = AROUND + outlines.areas.map((a) => a.d).join("");
export const outline = (code: string) => ATLAS.find((a) => a.code === code);

/** Everything from Iceland to Cyprus. A test checks it against the outlines. */
export const EUROPE: Box = { x: 281, y: 134, w: 826, h: 855 };
export const DRAWN = { right: 1688, bottom: 4000 };

/** The most pixels for one unit. The outlines look rough any closer, and every country but the tiniest has room for its figure. */
export const CLOSEST = 6;
