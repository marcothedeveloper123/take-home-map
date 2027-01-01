import { useCallback, useMemo, useState } from "react";
import { europe } from "../map/frames.ts";
import type { Box } from "../map/geometry.ts";
import { useSize } from "../state/useSize.ts";
import type { Reach } from "./Sheet.tsx";

/** What the zoom buttons take of the map's top right corner. Only Cyprus lies that far east, and it is at the bottom. */
const buttons = (right: number, y: number): Box[] => [{ x: right - 222, y, w: 222, h: 62 }, ...(window.innerWidth < 360 ? [{ x: right - 62, y, w: 62, h: 108 }] : [])];

/**
 * Measures the front page: the map's frame, and what the words, the buttons, an open panel and a phone's own edges
 * cover of it. The map puts no figure there. The refs go on the elements that are measured.
 */
export function useLayout() {
  const [frame, { w, h }] = useSize<HTMLElement>();
  const [clear, safe] = useSize<HTMLDivElement>();
  const [reach, setReach] = useState<Reach>({ left: 0, bottom: 0 });
  const onReach = useCallback((r: Reach) => setReach((was) => (was.left === r.left && was.bottom === r.bottom ? was : r)), []);

  const [head, top] = useSize<HTMLElement>();
  const [foot, end] = useSize<HTMLDivElement>();
  // The words stand beside the countries on a wide screen, and above and below them on a tall one.
  const beside = top.w < w * 0.9;
  const words = useMemo(
    () => ({ right: w - (safe.w || w), top: beside ? 0 : top.h, left: beside ? top.w : 0, bottom: beside ? h - (safe.h || h) : end.h }),
    [w, h, safe.w, safe.h, beside, top.w, top.h, end.h],
  );
  const covered = useMemo(
    () => ({ ...words, left: Math.max(words.left, reach.left), bottom: Math.max(words.bottom, reach.bottom), hidden: reach.left, boxes: [...buttons(w - words.right, words.top), ...(beside ? [{ x: 0, y: 0, ...top }, { x: 0, y: h - end.h, ...end }] : [])] }),
    [w, h, words, reach, beside, top, end],
  );
  return { frame, clear, head, foot, w, h, home: europe(w, h, words), words, covered, onReach };
}
