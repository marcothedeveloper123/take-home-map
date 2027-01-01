import { describe, expect, it } from "vitest";
import type { View } from "./geometry.ts";
import { follow, limit, type Limits, pan, partWay, refit, zoomAt } from "./zoom.ts";

const home = { x: 200, y: 100, z: 0.5 };
const limits: Limits = { w: 400, h: 400, home, closest: 6, paper: { right: 1700, bottom: 1500 } };
const under = (v: View, x: number, y: number) => [v.x + x / v.z, v.y + y / v.z];
const close = (a: number[], b: number[]) => a.forEach((n, i) => expect(n).toBeCloseTo(b[i]!, 6));

describe("zooming", () => {
  it("keeps the spot under the pointer where it is", () => {
    const v = zoomAt(home, 3, [250, 180], limits);
    expect(v.z).toBe(1.5);
    close(under(v, 250, 180), under(home, 250, 180));
  });
  it("stops at the closest view and at the whole map", () => {
    expect(zoomAt(home, 100, [200, 200], limits).z).toBe(6);
    expect(zoomAt(zoomAt(home, 4, [10, 390], limits), 0.01, [300, 20], limits)).toEqual(home);
  });
  it("never loses the map, however far it is dragged", () => {
    for (const z of [0.6, 1, 3, 6])
      for (const [dx, dy] of [[1e5, 1e5], [-1e5, -1e5], [1e5, -1e5]] as const) {
        const v = pan({ x: 500, y: 400, z }, dx, dy, limits);
        const [mx, my] = under(v, 200, 200) as [number, number];
        expect(mx).toBeGreaterThanOrEqual(home.x);
        expect(mx).toBeLessThanOrEqual(home.x + 400 / home.z);
        expect(my).toBeGreaterThanOrEqual(home.y);
        expect(my).toBeLessThanOrEqual(home.y + 400 / home.z);
      }
  });
  it("does not move the whole map", () => expect(pan(home, 80, -60, limits)).toEqual(home));
  it("follows two fingers that spread and slide", () => {
    const v = follow({ x: 500, y: 400, z: 1 }, [[100, 200], [200, 200]], [[110, 230], [310, 230]], limits);
    expect(v.z).toBe(2);
    close(under(v, 210, 230), [650, 600]);
  });
  it("holds a spot still on the way in, and arrives", () => {
    const to = zoomAt(home, 4, [300, 100], limits);
    close(under(partWay(home, to, 0.4), 300, 100), under(home, 300, 100));
    close(Object.values(partWay(home, to, 1)), [to.z, to.x, to.y]);
  });
  it("keeps its middle when the frame changes size", () => {
    const v = { x: 500, y: 400, z: 2 };
    close(under(refit(v, limits, { w: 600, h: 300 }), 300, 150), under(v, 200, 200));
  });
  it("is steady once limited", () => {
    const v = limit({ x: 9999, y: -9999, z: 2 }, limits);
    expect(limit(v, limits)).toEqual(v);
  });
});
