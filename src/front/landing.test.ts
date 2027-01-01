import { describe, expect, it } from "vitest";
import { ATLAS, DRAWN, EUROPE } from "../map/atlas.ts";
import { europe } from "../map/frames.ts";
import { bounds } from "../map/geometry.ts";
import { buttons, FRAMES } from "./screens.ts";

describe("the whole map", () => {
  it.each(FRAMES)("shows every country on %s, with space around it and no words or buttons over it", (_, w, h, over) => {
    const v = europe(w, h, over);
    const { top: above = 0, right: east = 0, bottom: below = 0, left: west = 0 } = over;
    for (const o of ATLAS)
      for (const r of o.all) {
        const b = bounds(r);
        const [left, top, right, foot] = [(b.x - v.x) * v.z, (b.y - v.y) * v.z, (b.x + b.w - v.x) * v.z, (b.y + b.h - v.y) * v.z];
        expect(Math.min(left - west, top - above, w - east - right, h - below - foot), o.code).toBeGreaterThanOrEqual(7);
        expect(right > w - east - buttons(w).w - 8 && top < above + buttons(w).h, `${o.code} under the buttons`).toBe(false);
      }
  });
  it("never shows where the drawn land stops", () => {
    for (const [, w, h, over] of FRAMES) {
      const v = europe(w, h, over);
      expect(v.x + w / v.z).toBeLessThanOrEqual(DRAWN.right + 0.01);
      expect(v.y + h / v.z).toBeLessThanOrEqual(DRAWN.bottom + 0.01);
    }
  });
  it("knows how far the countries reach", () => {
    for (const o of ATLAS) for (const b of o.all.map(bounds)) expect(b.x >= EUROPE.x && b.y >= EUROPE.y && b.x + b.w <= EUROPE.x + EUROPE.w && b.y + b.h <= EUROPE.y + EUROPE.h, o.code).toBe(true);
  });
});
