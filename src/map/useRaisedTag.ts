import { useMemo } from "react";
import type { Figures } from "../lib/types.ts";
import { outline } from "./atlas.ts";
import { boxOf, type Covered, type Shown } from "./visibleLabels.ts";
import type { Box, View } from "./geometry.ts";
import { placeTag } from "./tag.ts";

/** Where a tag may stand. Between the words on the left there is open sea, so only a panel closes that side. */
const openFor = (w: number, h: number, { top, right, bottom, hidden }: Covered): Box => ({ x: hidden + 6, y: top + 6, w: w - hidden - right - 12, h: h - top - bottom - 12 });

/** The raised country with a place for its tag, clear of every figure but its own. */
export function useRaisedTag(raised: string | undefined, figures: Figures | undefined, labels: Shown[], view: View, w: number, h: number, covered: Covered) {
  return useMemo(() => {
    const [o, f] = [raised && outline(raised), raised && figures?.get(raised)];
    if (!o || !f) return undefined;
    const tag = placeTag(o, f, view, openFor(w, h, covered), [...covered.boxes, ...labels.filter((s) => s.code !== raised).map((s) => boxOf(s.l, view))]);
    return tag && { o, f, tag };
  }, [raised, figures, labels, view, w, h, covered]);
}
