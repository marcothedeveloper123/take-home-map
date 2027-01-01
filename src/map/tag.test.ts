import { describe, expect, it } from "vitest";
import { buttons, FRAMES } from "../front/screens.ts";
import { rank } from "../lib/rank.ts";
import { liveAreas } from "../testing/figures.ts";
import { outline } from "./atlas.ts";
import { europe } from "./frames.ts";
import type { Box } from "./geometry.ts";
import { boxOf, labelsFor, meets } from "./visibleLabels.ts";
import { placeTag } from "./tag.ts";

const figures = new Map(rank(liveAreas).map((r) => [r.area.code, r.figure]));

describe("the tag of the raised country", () => {
  it.each(FRAMES)("finds a place on %s for any country, clear of words, buttons and other figures", (_, w, h, over) => {
    const { top = 0, right = 0, bottom = 0, left = 0 } = over;
    const view = europe(w, h, over);
    const corner = buttons(w);
    const words: Box[] = [{ x: w - right - corner.w - 10, y: top + 10, ...corner }, { x: 0, y: 0, w: left, h }];
    const labels = labelsFor(figures, Math.min(120, Math.min(w, h) * 0.17), view, w, h, { top, right, bottom, left, boxes: words, hidden: 0 });
    const open = { x: 6, y: top + 6, w: w - right - 12, h: h - top - bottom - 12 };
    const without: string[] = [];
    for (const [code, f] of figures) {
      const o = outline(code)!;
      const taken = [...words, ...labels.filter((s) => s.code !== code).map((s) => boxOf(s.l, view))];
      const tag = placeTag(o, f, view, open, taken);
      if (!tag) {
        without.push(code);
        continue;
      }
      const [x, y] = [(o.middle[0] - view.x) * view.z + tag.off[0] - tag.w / 2, (o.middle[1] - view.y) * view.z + tag.off[1] - tag.h / 2];
      const box = { x, y, w: tag.w, h: tag.h };
      expect(taken.filter((b) => meets(b, box)), code).toEqual([]);
      expect(x >= open.x && y >= open.y && x + tag.w <= open.x + open.w && y + tag.h <= open.y + open.h, code).toBe(true);
    }
    expect(without).toEqual([]);
  });
  it("needs a line only beside a country too small to carry it", () => {
    const view = europe(1440, 900, { left: 370 });
    const tag = (code: string) => placeTag(outline(code)!, figures.get(code)!, view, { x: 0, y: 0, w: 1440, h: 900 }, [])!;
    for (const code of ["DE", "IT", "PT", "FR"]) expect(tag(code).line, code).toBeUndefined();
    for (const code of ["MT", "LU"]) expect(tag(code).line, code).toBeDefined();
  });
});
