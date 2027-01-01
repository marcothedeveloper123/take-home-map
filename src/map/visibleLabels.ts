import { useMemo } from "react";
import type { Figure, Figures } from "../lib/types.ts";
import { ATLAS } from "./atlas.ts";
import type { Sides } from "./frames.ts";
import { type Label, label, labelBeside, labelWithin, neverFits } from "./labels.ts";
import type { Box, View } from "./geometry.ts";

/** How much of the map something else covers, in pixels from each side. */
export interface Covered extends Sides {
  /** Words and buttons over the map. */
  boxes: Box[];
  /** How much of `left` hides the map altogether, as a panel does. Between words on the left, labels still show. */
  hidden: number;
}
const OPEN: Covered = { top: 0, right: 0, bottom: 0, left: 0, boxes: [], hidden: 0 };

/** A label that shows, and whose it is. */
export interface Shown {
  code: string;
  f: Figure;
  l: Label;
}

const BESIDE_FROM = 1.5;

/** Where a label lies in the frame, in pixels. */
export const boxOf = ({ at, width, height }: Label, v: View): Box => ({ x: (at[0] - v.x) * v.z - width / 2, y: (at[1] - v.y) * v.z - height / 2, w: width, h: height });
export const meets = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function labelsFor(figures: Figures, most: number, v: View, w: number, h: number, c: Covered): Shown[] {
  const open = { left: c.left + 6, top: c.top + 6, right: w - c.right - 6, bottom: h - c.bottom - 6 };
  const seen = { x: v.x + open.left / v.z, y: v.y + open.top / v.z, w: (open.right - open.left) / v.z, h: (open.bottom - open.top) / v.z };
  const shows = (l: Label) => {
    const box = boxOf(l, v);
    return box.x >= c.hidden + 2 && box.y >= open.top - 4 && box.x + box.w <= open.right + 4 && box.y + box.h <= open.bottom + 4 && !c.boxes.some((b) => meets(box, b));
  };
  return ATLAS.flatMap((o) => {
    const f = figures.get(o.code);
    if (!f) return [];
    let l = label(o, f, most, v.z);
    if (l && !shows(l)) l = labelWithin(o, f, most, v.z, seen);
    if (!l && v.z > BESIDE_FROM && neverFits(o, f)) l = labelBeside(o, f, v.z);
    // Half a number could be misread, so a label shows in full or not at all.
    return l && shows(l) ? [{ code: o.code, f, l }] : [];
  });
}

const NONE: Shown[] = [];
/** The labels for one view, also of countries whose usual spot is out of sight and of the tiniest from the side. */
export const useLabels = (figures: Figures | undefined, most: number, v: View, w: number, h: number, covered: Covered = OPEN) =>
  useMemo(() => (figures ? labelsFor(figures, most, v, w, h, covered) : NONE), [figures, most, v, w, h, covered]);
